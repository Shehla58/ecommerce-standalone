import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
  
  public currentUser$ = this.currentUserSubject.asObservable();
  public isLoggedIn$ = this.isLoggedInSubject.asObservable();

  constructor() {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
          const user = JSON.parse(savedUser);
          this.currentUserSubject.next(user);
          this.isLoggedInSubject.next(true);
        }
      } catch (error) {
        console.error('Error loading user from storage:', error);
      }
    }
  }

  private setCurrentUser(user: User | null): void {
    this.currentUserSubject.next(user);
    this.isLoggedInSubject.next(!!user);
    
    if (typeof window !== 'undefined' && window.localStorage) {
      if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
      } else {
        localStorage.removeItem('currentUser');
      }
    }
  }

  login(email: string, password: string): Observable<boolean> {
    // Simulate API call
    return new Observable(observer => {
      setTimeout(() => {
        // Mock authentication - in real app, this would be an API call
        if (email === 'demo@shopeasy.com' && password === 'demo123') {
          const user: User = {
            id: '1',
            email: email,
            firstName: 'Demo',
            lastName: 'User',
            phone: '+1-555-0123',
            createdAt: new Date(),
            updatedAt: new Date(),
            preferences: {
              newsletter: true,
              smsNotifications: false,
              emailNotifications: true,
              language: 'en',
              currency: 'USD',
              theme: 'light'
            }
          };
          
          this.setCurrentUser(user);
          observer.next(true);
        } else {
          observer.next(false);
        }
        observer.complete();
      }, 1000);
    });
  }

  register(userData: Partial<User>, password: string): Observable<boolean> {
    // Simulate API call
    return new Observable(observer => {
      setTimeout(() => {
        const user: User = {
          id: Date.now().toString(),
          email: userData.email || '',
          firstName: userData.firstName || '',
          lastName: userData.lastName || '',
          phone: userData.phone,
          createdAt: new Date(),
          updatedAt: new Date(),
          preferences: {
            newsletter: true,
            smsNotifications: false,
            emailNotifications: true,
            language: 'en',
            currency: 'USD',
            theme: 'light'
          }
        };
        
        this.setCurrentUser(user);
        observer.next(true);
        observer.complete();
      }, 1000);
    });
  }

  logout(): void {
    this.setCurrentUser(null);
    
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem('currentUser');
    }
  }

  updateProfile(userData: Partial<User>): Observable<boolean> {
    const currentUser = this.currentUserSubject.getValue();
    if (!currentUser) {
      return of(false);
    }

    return new Observable(observer => {
      setTimeout(() => {
        const updatedUser: User = {
          ...currentUser,
          ...userData,
          updatedAt: new Date()
        };
        
        this.setCurrentUser(updatedUser);
        observer.next(true);
        observer.complete();
      }, 500);
    });
  }

  changePassword(currentPassword: string, newPassword: string): Observable<boolean> {
    // Simulate API call
    return new Observable(observer => {
      setTimeout(() => {
        // Mock password change - in real app, this would validate current password
        observer.next(true);
        observer.complete();
      }, 1000);
    });
  }

  resetPassword(email: string): Observable<boolean> {
    // Simulate API call
    return new Observable(observer => {
      setTimeout(() => {
        // Mock password reset - in real app, this would send reset email
        observer.next(true);
        observer.complete();
      }, 1000);
    });
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.getValue();
  }

  isAuthenticated(): boolean {
    return this.isLoggedInSubject.getValue();
  }
}