import QRCode from 'qrcode';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Shorten } from './shorten';

function setInputValue(input: HTMLInputElement, value: string): void {
  input.value = value;
  input.dispatchEvent(new Event('input'));
}

function submitForm(fixture: ComponentFixture<Shorten>): void {
  const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
  form.dispatchEvent(new Event('submit', { cancelable: true }));
}

const RESPONSE = {
  shortCode: 'aB3xQ',
  shortUrl: 'http://localhost:8080/aB3xQ',
  originalUrl: 'https://example.com/page',
  createdAt: '2020-06-01T12:00:00Z',
  expiresAt: null,
};

describe('Shorten', () => {
  let fixture: ComponentFixture<Shorten>;
  let component: Shorten;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Shorten],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Shorten);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('shows the shortened link after a successful submit', () => {
    const urlInput = fixture.nativeElement.querySelector('input[type="url"]') as HTMLInputElement;
    setInputValue(urlInput, 'https://example.com/page');
    fixture.detectChanges();
    submitForm(fixture);

    const req = httpMock.expectOne('http://localhost:8080/api/v1/urls');
    expect(req.request.method).toBe('POST');
    req.flush({
      shortCode: 'aB3xQ',
      shortUrl: 'http://localhost:8080/aB3xQ',
      originalUrl: 'https://example.com/page',
      createdAt: new Date().toISOString(),
      expiresAt: null,
    });
    fixture.detectChanges();

    const link = fixture.nativeElement.querySelector('.result__link');
    expect(link?.textContent).toContain('aB3xQ');
  });

  it('does not call the API when the URL is blank', () => {
    submitForm(fixture);
    httpMock.expectNone('http://localhost:8080/api/v1/urls');
  });

  it('surfaces the backend error message on failure', () => {
    const urlInput = fixture.nativeElement.querySelector('input[type="url"]') as HTMLInputElement;
    setInputValue(urlInput, 'https://example.com/page');
    fixture.detectChanges();
    submitForm(fixture);

    const req = httpMock.expectOne('http://localhost:8080/api/v1/urls');
    req.flush('originalUrl must not point back to Linkly', {
      status: 400,
      statusText: 'Bad Request',
    });
    fixture.detectChanges();

    const error = fixture.nativeElement.querySelector('.shorten-form__error');
    expect(error?.textContent).toContain('originalUrl');
  });

  function submitUrl(url: string): void {
    const urlInput = fixture.nativeElement.querySelector('input[type="url"]') as HTMLInputElement;
    setInputValue(urlInput, url);
    fixture.detectChanges();
    submitForm(fixture);
  }

  it('sends trimmed values and the expiration date for the chosen number of days', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2020-06-01T12:00:00Z'));
    component['customCode'].set('  mi-alias  ');
    component['expiration'].set('7');

    submitUrl('  https://example.com/page  ');

    const req = httpMock.expectOne('http://localhost:8080/api/v1/urls');
    expect(req.request.body).toEqual({
      originalUrl: 'https://example.com/page',
      customCode: 'mi-alias',
      expiresAt: '2020-06-08T12:00:00.000Z',
    });
    req.flush(RESPONSE);
  });

  it('shows a generic message when the error has no readable text', () => {
    submitUrl('https://example.com/page');

    httpMock
      .expectOne('http://localhost:8080/api/v1/urls')
      .flush(null, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    const error = fixture.nativeElement.querySelector('.shorten-form__error');
    expect(error?.textContent).toContain('No se pudo acortar el link.');
  });

  describe('copying the short link', () => {
    afterEach(() => {
      Reflect.deleteProperty(navigator, 'clipboard');
    });

    function givenClipboard(writeText: () => Promise<void>): ReturnType<typeof vi.fn> {
      const spy = vi.fn(writeText);
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: spy },
        configurable: true,
      });
      return spy;
    }

    it('confirms the copy for a moment', async () => {
      vi.useFakeTimers();
      const writeText = givenClipboard(() => Promise.resolve());
      component['result'].set(RESPONSE);

      component.copyLink();
      await vi.advanceTimersByTimeAsync(0);
      expect(writeText).toHaveBeenCalledWith(RESPONSE.shortUrl);
      expect(component['copied']()).toBe(true);

      await vi.advanceTimersByTimeAsync(1800);
      expect(component['copied']()).toBe(false);
    });

    it('does not confirm when the browser rejects the copy', async () => {
      const writeText = givenClipboard(() => Promise.reject(new Error('denied')));
      component['result'].set(RESPONSE);

      component.copyLink();
      await Promise.resolve();

      expect(writeText).toHaveBeenCalledWith(RESPONSE.shortUrl);
      expect(component['copied']()).toBe(false);
    });

    it('does nothing without a clipboard', () => {
      component['result'].set(RESPONSE);

      component.copyLink();

      expect(component['copied']()).toBe(false);
    });

    it('does nothing without a result', () => {
      const writeText = givenClipboard(() => Promise.resolve());

      component.copyLink();

      expect(writeText).not.toHaveBeenCalled();
    });
  });

  it('clears the form and the result to shorten another link', () => {
    component['result'].set(RESPONSE);
    component['originalUrl'].set('https://example.com');
    component['customCode'].set('alias');
    component['expiration'].set('7');
    component['error'].set('error previo');

    component.reset();

    expect(component['result']()).toBeNull();
    expect(component['originalUrl']()).toBe('');
    expect(component['customCode']()).toBe('');
    expect(component['expiration']()).toBe('never');
    expect(component['error']()).toBeNull();
  });

  it('draws the QR code of the short link', async () => {
    const toCanvas = vi.spyOn(QRCode, 'toCanvas').mockResolvedValue(undefined);

    component['result'].set(RESPONSE);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(toCanvas).toHaveBeenCalledWith(
      fixture.nativeElement.querySelector('[data-qr]'),
      RESPONSE.shortUrl,
      expect.anything(),
    );
  });

  it('keeps the result visible when the QR code cannot be drawn', async () => {
    const toCanvas = vi.spyOn(QRCode, 'toCanvas').mockRejectedValue(new Error('sin canvas'));

    component['result'].set(RESPONSE);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(toCanvas).toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('.result__link')?.textContent).toContain('aB3xQ');
  });
});
