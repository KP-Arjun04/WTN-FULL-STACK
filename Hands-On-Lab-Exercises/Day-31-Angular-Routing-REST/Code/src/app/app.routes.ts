import { Routes } from '@angular/router';
import { HomeComponent, StudentComponent, ProfileComponent, RegistrationComponent } from './pages';
import { CardLabComponent } from './card-lab';
import { DirectivesLabComponent, ServiceLabComponent } from './practice-pages';
export const routes: Routes = [
  {path:'home',component:HomeComponent},
  {path:'students',component:StudentComponent},
  {path:'students/:id',component:ProfileComponent},
  {path:'add-student',component:RegistrationComponent},
  {path:'practice/cards',component:CardLabComponent,data:{trace:false}},
  {path:'practice/lifecycle',component:CardLabComponent,data:{trace:true}},
  {path:'practice/directives',component:DirectivesLabComponent},
  {path:'practice/services',component:ServiceLabComponent},
  {path:'',pathMatch:'full',redirectTo:'home'}
];
