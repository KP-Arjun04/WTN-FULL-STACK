import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
@Component({selector:'app-root',standalone:true,imports:[RouterLink,RouterLinkActive,RouterOutlet],
  template:`<aside class="workspace-sidebar"><strong class="brand">Westbridge</strong>
    <span class="nav-caption">Workspace</span><nav>
    <a routerLink="/home" routerLinkActive="active">Home</a>
    <a routerLink="/students" routerLinkActive="active">Students</a>
    <a routerLink="/add-student" routerLinkActive="active">Register</a>
    <a routerLink="/practice/cards" routerLinkActive="active">Components</a>
    <a routerLink="/practice/directives" routerLinkActive="active">Directives</a>
    <a routerLink="/practice/services" routerLinkActive="active">Services</a></nav>
    <div class="sidebar-user"><span class="avatar">W</span>Lab workspace</div></aside>
    <div class="workspace-top"><strong>Westbridge Institute of Technology</strong><span>Student management</span></div>
    <main><router-outlet/></main>`})
export class AppComponent {}
