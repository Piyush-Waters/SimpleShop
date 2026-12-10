import { AbstractControl, ValidationErrors } from '@angular/forms';

// Custom Validator: checks that a form input does NOT contain spaces.
export function noSpacesValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string;
  if (value && value.includes(' ')) {
    return { hasSpaces: true };
  }
  return null;
}
