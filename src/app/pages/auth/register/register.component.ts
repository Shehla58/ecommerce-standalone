import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { User } from '../../../models/user.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  isLoading = false;
  showPassword = false;
  showConfirmPassword = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    if (this.password !== this.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    this.isLoading = true;
    const [firstName, ...lastNameParts] = this.name.split(' ');
    const lastName = lastNameParts.join(' ') || '';
    
    const newUser: User = {
      id: '',
      firstName: firstName,
      lastName: lastName,
      email: this.email,
      username: this.email,
      phone: '',
      address: [],
      preferences: { 
        newsletter: false, 
        darkTheme: false,
        smsNotifications: false,
        emailNotifications: true,
        language: 'en',
        currency: 'USD',
        theme: 'light'
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.authService.register(newUser, this.password).subscribe({
      next: (user) => {
        console.log('Registration successful:', user);
        this.router.navigate(['/']);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Registration failed:', error);
        this.isLoading = false;
      }
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}