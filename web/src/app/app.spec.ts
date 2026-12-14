import { ThemeService } from './core/services/theme';
import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  afterEach(() => {
    localStorage.removeItem('linkly.theme');
    document.documentElement.removeAttribute('data-theme');
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the brand name', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.shell__brand')?.textContent).toContain('Linkly');
  });

  it.each([
    { from: 'light', expectedDark: true },
    { from: 'dark', expectedDark: false },
  ] as const)('switches from the $from theme with the toggle', ({ from, expectedDark }) => {
    const theme = TestBed.inject(ThemeService);
    theme.setChoice(from);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const toggle = fixture.nativeElement.querySelector('app-button') as HTMLElement;

    toggle.click();

    expect(theme.isDark()).toBe(expectedDark);
  });
});
