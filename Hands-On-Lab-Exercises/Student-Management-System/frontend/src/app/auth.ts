import { Component, inject, Injectable } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
export interface LoginResult { accessToken:string; tokenType:string; expiresIn:number; username:string; role:string; }
@Injectable({providedIn:'root'})
export class AuthService {
  constructor(private http:HttpClient) {}
  login(username:string,password:string):Observable<LoginResult> {
    return this.http.post<LoginResult>('/auth/login',{username,password}).pipe(tap(r=>{
      localStorage.setItem('sms-token',r.accessToken);localStorage.setItem('sms-user',r.username);localStorage.setItem('sms-role',r.role);
    }));
  }
  logout(){localStorage.removeItem('sms-token');localStorage.removeItem('sms-user');localStorage.removeItem('sms-role');}
  get token(){return localStorage.getItem('sms-token');}
}
export const authInterceptor:HttpInterceptorFn=(request,next)=>{
  const token=localStorage.getItem('sms-token');
  return next(token && request.url.startsWith('/api/') ? request.clone({setHeaders:{Authorization:`Bearer ${token}`}}) : request);
};
export const authGuard=()=>{
  const router=inject(Router);
  if(localStorage.getItem('sms-token'))return true;
  router.navigate(['/login']);return false;
};
@Component({standalone:true,imports:[CommonModule,FormsModule],template:`
<section class="login-card"><p class="section-label">Student Management System</p><h1>Sign in</h1>
<p>Use a demo role to open the dashboard.</p><form (ngSubmit)="submit()"><label>Username<input name="username" [(ngModel)]="username" required></label>
<label>Password<input name="password" type="password" [(ngModel)]="password" required></label><button>Sign in</button></form>
<p class="login-error" *ngIf="error">{{error}}</p><small>admin/admin123 · faculty/faculty123 · student/student123</small></section>`})
export class LoginComponent {
  private auth=inject(AuthService);private router=inject(Router);username='admin';password='admin123';error='';
  submit(){this.error='';this.auth.login(this.username,this.password).subscribe({next:()=>this.router.navigate(['/home']),error:()=>this.error='Login failed. Check the demo credentials and ensure backend services are running.'});}
}
