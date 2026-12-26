import { Routes } from '@angular/router';
import { HomeComponent, StudentComponent, ProfileComponent, RegistrationComponent } from './pages';
import { CardLabComponent } from './card-lab';
import { DirectivesLabComponent, ServiceLabComponent } from './practice-pages';
import { authGuard, LoginComponent } from './auth';
import { CoursesComponent } from './courses';
import { MarksComponent } from './marks';
export const routes: Routes = [
  {path:'login',component:LoginComponent},
  {path:'home',component:HomeComponent,canActivate:[authGuard]},
  {path:'students',component:StudentComponent,canActivate:[authGuard]},
  {path:'courses',component:CoursesComponent,canActivate:[authGuard]},
  {path:'marks',component:MarksComponent,canActivate:[authGuard]},
  {path:'students/:id',component:ProfileComponent,canActivate:[authGuard]},
  {path:'add-student',component:RegistrationComponent,canActivate:[authGuard]},
  {path:'practice/cards',component:CardLabComponent,data:{trace:false},canActivate:[authGuard]},
  {path:'practice/lifecycle',component:CardLabComponent,data:{trace:true},canActivate:[authGuard]},
  {path:'practice/directives',component:DirectivesLabComponent,canActivate:[authGuard]},
  {path:'practice/services',component:ServiceLabComponent,canActivate:[authGuard]},
  {path:'',pathMatch:'full',redirectTo:'login'}
];
