import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
interface Course { id?:number; name:string; }
@Component({standalone:true,imports:[CommonModule,FormsModule],template:`<section class="directory"><h1>Course management</h1><p>Manage the catalogue through the course service.</p>
<form *ngIf="canWrite" (ngSubmit)="add()"><input name="name" [(ngModel)]="name" required placeholder="Course name"><button>Add course</button></form>
<p>{{message}}</p><ul><li *ngFor="let c of courses">{{c.id}} — {{c.name}} <button *ngIf="canWrite" (click)="remove(c)">Delete</button></li></ul></section>`})
export class CoursesComponent implements OnInit {
  private http=inject(HttpClient);courses:Course[]=[];name='';message='';canWrite=localStorage.getItem('sms-role')!=='STUDENT';
  ngOnInit(){this.load();}load(){this.http.get<Course[]>('/api/courses').subscribe({next:r=>{this.courses=r;this.message='Loaded';},error:()=>this.message='Could not load courses.'});}
  add(){this.http.post<Course>('/api/courses',{name:this.name}).subscribe({next:()=>{this.name='';this.load();},error:()=>this.message='Course save failed.'});}
  remove(c:Course){if(c.id)this.http.delete('/api/courses/'+c.id).subscribe({next:()=>this.load(),error:()=>this.message='Delete failed.'});}
}
