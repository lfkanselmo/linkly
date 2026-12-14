import { ThemeService } from './core/services/theme';
import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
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

  it('toggles between the dark and light themes', () => {
    const theme = TestBed.inject(ThemeService);
    theme.setChoice('light');
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const toggle = fixture.nativeElement.querySelector('app-button') as HTMLElement;

    toggle.click();
    expect(theme.isDark()).toBe(true);

    toggle.click();
    expect(theme.isDark()).toBe(false);
  });
});
