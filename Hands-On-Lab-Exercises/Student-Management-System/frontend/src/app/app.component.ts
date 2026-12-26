import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './auth';
import { inject } from '@angular/core';
@Component({selector:'app-root',standalone:true,imports:[RouterLink,RouterLinkActive,RouterOutlet],
  template:`<aside class="workspace-sidebar"><strong class="brand">Westbridge</strong>
    <span class="nav-caption">Workspace</span><nav>
    <a routerLink="/home" routerLinkActive="active">Home</a>
    <a routerLink="/students" routerLinkActive="active">Students</a>
    <a routerLink="/courses" routerLinkActive="active">Courses</a>
    <a routerLink="/marks" routerLinkActive="active">Marks</a>
    <a routerLink="/add-student" routerLinkActive="active">Register</a>
    <a routerLink="/practice/cards" routerLinkActive="active">Components</a>
    <a routerLink="/practice/directives" routerLinkActive="active">Directives</a>
    <a routerLink="/practice/services" routerLinkActive="active">Services</a></nav>
    <button class="logout" (click)="logout()">Sign out</button>
    <div class="sidebar-user"><span class="avatar">W</span>Lab workspace</div></aside>
    <div class="workspace-top"><strong>Westbridge Institute of Technology</strong><span>Student management</span></div>
    <main><router-outlet/></main>`})
export class AppComponent { private auth=inject(AuthService); private router=inject(Router); logout(){this.auth.logout();this.router.navigate(['/login']);} }
