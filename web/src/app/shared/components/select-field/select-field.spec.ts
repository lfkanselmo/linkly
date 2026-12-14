import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectField } from './select-field';

const OPTIONS = [
  { value: 'never', label: 'Nunca' },
  { value: '7', label: '7 días' },
];

describe('SelectField', () => {
  let fixture: ComponentFixture<SelectField>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectField);
    fixture.componentRef.setInput('label', 'Expira');
    fixture.componentRef.setInput('options', OPTIONS);
    fixture.detectChanges();
  });

  function trigger(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('.select__trigger');
  }

  function menu(): HTMLElement | null {
    return fixture.nativeElement.querySelector('.select__menu');
  }

  it('shows the placeholder while no option matches the value', () => {
    expect(trigger().textContent).toContain('Seleccionar');
  });

  it('shows the label of the selected value', () => {
    fixture.componentInstance.value.set('7');
    fixture.detectChanges();

    expect(trigger().textContent).toContain('7 días');
  });

  it('selects an option and closes the menu', () => {
    trigger().click();
    fixture.detectChanges();

    const options = fixture.nativeElement.querySelectorAll('.select__option');
    (options[1] as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.value()).toBe('7');
    expect(menu()).toBeNull();
  });

  it('closes when clicking outside but not when clicking inside', () => {
    trigger().click();
    fixture.detectChanges();

    fixture.nativeElement.querySelector('.select__label').click();
    fixture.detectChanges();
    expect(menu()).not.toBeNull();

    document.body.click();
    fixture.detectChanges();
    expect(menu()).toBeNull();
  });

  it('closes with the escape key', () => {
    trigger().click();
    fixture.detectChanges();

    fixture.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(menu()).toBeNull();
  });
});
