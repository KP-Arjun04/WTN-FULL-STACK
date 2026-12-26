import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Student, StudentService } from './student.service';

@Component({
  standalone:true, imports:[CommonModule,FormsModule,RouterLink],
  template:`<div class="card-lab">
    <p class="section-label">Angular practice</p><h1>Directives and pipes</h1>
    <label>Department <select [(ngModel)]="department"><option value="">All departments</option>
      @for(d of departments;track d){<option [value]="d">{{d}}</option>}</select></label>
    @if(filtered.length){<div class="card-grid">
      @for(s of filtered;track s.studentId){<article [ngClass]="{'pass':s.marks>=50}">
        <h2>{{s.studentName | uppercase}}</h2><p [ngStyle]="{'font-weight':'600'}">{{s.department | lowercase}}</p>
        <p>Marks {{s.marks | number:'1.0-1'}}</p></article>}
    </div>} @else {<p>No matching students.</p>}
    <p>Today {{today | date:'mediumDate'}} · Sample fee {{100 | currency:'INR'}}</p>
    <a routerLink="/students">Back to dashboard</a></div>`
})
export class DirectivesLabComponent {
  private service=inject(StudentService);
  students:Student[]=[]; department=''; today=new Date();
  get departments(){return [...new Set(this.students.map(s=>s.department))];}
  get filtered(){return this.students.filter(s=>!this.department||s.department===this.department);}
  constructor(){this.service.getStudents().subscribe(s=>this.students=s);}
}

@Component({
  standalone:true, imports:[RouterLink],
  template:`<div class="card-lab"><p class="section-label">Angular practice</p>
    <h1>Student service</h1><p>Records returned by the injected StudentService.</p>
    <button (click)="load()">Call getStudents()</button><p>{{message}}</p>
    <ul>@for(s of students;track s.studentId){<li>{{s.studentName}} · {{s.department}} · {{s.marks}}</li>}</ul>
    <a routerLink="/students">Back to dashboard</a></div>`
})
export class ServiceLabComponent {
  private service=inject(StudentService);
  students:Student[]=[]; message='';
  constructor(){this.load();}
  load(){this.message='Loading…';this.service.getStudents().subscribe({
    next:s=>{this.students=s;this.message='Response received';},error:()=>this.message='Request failed.'
  });}
}
