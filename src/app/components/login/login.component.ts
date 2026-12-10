import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { noSpacesValidator } from '../../validators/custom.validators';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit {
  // Reactive Form using FormGroup
  loginForm!: FormGroup;
  loginError = '';
  infoMessage = '';

  // Dependency Injection: FormBuilder, AuthService, Router, ActivatedRoute
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Build FormGroup using FormBuilder, FormControl, Built-in Validators & Custom Validator
    this.loginForm = this.fb.group({
      email: new FormControl('', [
        Validators.required,
        Validators.email,
        noSpacesValidator, // Custom validator
      ]),
      password: new FormControl('', [
        Validators.required,
        Validators.minLength(5),
        noSpacesValidator, // Custom validator
      ]),
    });

    // Check query parameter (?reason=auth) sent by AuthGuard
    this.route.queryParams.subscribe((params) => {
      if (params['reason'] === 'auth') {
        this.infoMessage = 'Please log in first to access your Cart.';
      }
    });
  }

  // Easy getters for form controls in the template
  get emailControl(): FormControl {
    return this.loginForm.get('email') as FormControl;
  }

  get passwordControl(): FormControl {
    return this.loginForm.get('password') as FormControl;
  }

  onLogin(): void {
    this.loginError = '';

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password } = this.loginForm.value;
    const isSuccess = this.authService.login(email, password);

    if (isSuccess) {
      this.router.navigate(['/cart']);
    } else {
      this.loginError =
        'Invalid credentials! Only email "abc@w.com" and password "12345" can log in.';
    }
  }
}
