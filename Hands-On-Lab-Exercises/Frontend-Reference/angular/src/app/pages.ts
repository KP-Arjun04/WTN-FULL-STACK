import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { ViewChild } from '@angular/core';
import { Student, StudentService } from './student.service';
import { StudentCard } from './student-card';
@Component({standalone:true,imports:[CommonModule,RouterLink],
  template:`<div class="card-lab"><p class="section-label">Student directory</p>
  <h1>Student Management</h1><p>Browse student records, register a student or explore the Angular exercises.</p>
  <p>Today is {{today | date:'mediumDate'}}. Sample fee {{100 | currency:'INR'}}.</p>
  <div class="lab-links"><a routerLink="/students">Open dashboard</a><a routerLink="/add-student">Register student</a>
  <a routerLink="/practice/cards">Component practice</a></div></div>`})
export class HomeComponent { today=new Date(); }
@Component({standalone:true,imports:[CommonModule,FormsModule,RouterLink,StudentCard,MatTableModule,MatPaginatorModule,MatSortModule,
  MatFormFieldModule,MatInputModule,MatButtonModule,MatDialogModule],
  template:`<div class="directory"><div class="directory-heading"><div><h1>Student directory</h1>
  <p>Review academic performance and student profiles.</p></div><a class="add-link" routerLink="/add-student">+ Add student</a></div>
  <div class="metrics"><div class="metric"><span class="metric-icon">S</span><div><small>Total students</small><strong>{{students.length}}</strong></div></div>
  <div class="metric"><span class="metric-icon m1">D</span><div><small>Departments</small><strong>{{departmentCount}}</strong></div></div>
  <div class="metric"><span class="metric-icon m2">%</span><div><small>Average marks</small><strong>{{average}}%</strong></div></div>
  <div class="metric"><span class="metric-icon m3">!</span><div><small>Below 40%</small><strong>{{below}}</strong></div></div></div>
  <section class="directory-table"><div class="table-tools"><input placeholder="Filter by department" [(ngModel)]="department" (ngModelChange)="filter()">
  <button mat-button (click)="load()">Refresh</button></div>
  <table mat-table [dataSource]="table" matSort>
    <ng-container matColumnDef="studentName"><th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th><td mat-cell *matCellDef="let s"><a [routerLink]="['/students',s.studentId]">{{s.studentName}}</a></td></ng-container>
    <ng-container matColumnDef="department"><th mat-header-cell *matHeaderCellDef mat-sort-header>Department</th><td mat-cell *matCellDef="let s">{{s.department}}</td></ng-container>
    <ng-container matColumnDef="marks"><th mat-header-cell *matHeaderCellDef mat-sort-header>Marks</th><td mat-cell *matCellDef="let s">{{s.marks}}</td></ng-container>
    <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef>Actions</th><td mat-cell *matCellDef="let s"><button mat-button (click)="remove(s)">Delete</button></td></ng-container>
    <tr mat-header-row *matHeaderRowDef="columns"></tr><tr mat-row *matRowDef="let row;columns:columns"></tr>
  </table><mat-paginator [pageSize]="5" [pageSizeOptions]="[5,10,20]"/><div class="table-footer">{{message}}</div></section></div>
  <h2 id="component-cards">Component communication</h2>
  <button mat-button (click)="show=!show">Toggle cards</button>
  @if(show){ @for(s of filtered;track s.studentId){<student-card [student]="s" [trace]="$first && trace" (selected)="selected=$event"/>} }
  @if(selected){<p>Selected {{selected.studentName}}</p>}
  <section *ngIf="show"><span *ngFor="let s of filtered">{{s.studentName}} </span></section>
  <div [ngSwitch]="department.length > 0"><span *ngSwitchCase="true">Filter active</span><span *ngSwitchDefault>All departments</span></div>`})
export class StudentComponent implements OnInit {
  private service=inject(StudentService); private dialog=inject(MatDialog);
  private route=inject(ActivatedRoute);
  trace=this.route.snapshot.queryParamMap.get('trace')==='1';
  @ViewChild(MatPaginator) paginator!:MatPaginator; @ViewChild(MatSort) sort!:MatSort;
  table=new MatTableDataSource<Student>([]); columns=['studentName','department','marks','actions'];
  students:Student[]=[]; filtered:Student[]=[]; department=''; message=''; show=false; selected?:Student;
  get departmentCount(){return new Set(this.students.map(s=>s.department)).size;}
  get average(){return this.students.length?(this.students.reduce((n,s)=>n+Number(s.marks),0)/this.students.length).toFixed(1):'0.0';}
  get below(){return this.students.filter(s=>s.marks<40).length;}
  ngOnInit(){this.load();}
  ngAfterViewInit(){this.table.paginator=this.paginator;this.table.sort=this.sort;}
  load(){this.message='Loading…';this.service.getStudents().subscribe({next:s=>{this.students=s;this.filter();this.message='Loaded';},error:()=>this.message='Could not load students.'});}
  filter(){this.filtered=this.students.filter(s=>s.department.toLowerCase().includes(this.department.toLowerCase()));this.table.data=this.filtered;}
  remove(s:Student){this.dialog.open(ConfirmDialog,{data:s.studentName}).afterClosed().subscribe(ok=>{
    if(ok && s.studentId)this.service.deleteStudent(s.studentId).subscribe({next:()=>this.load(),error:()=>this.message='Delete failed.'});
  });}
}
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
@Component({standalone:true,imports:[MatDialogModule,MatButtonModule],
  template:`<h2 mat-dialog-title>Delete {{name}}?</h2><mat-dialog-actions><button mat-button (click)="close(false)">Cancel</button><button mat-button (click)="close(true)">Delete</button></mat-dialog-actions>`})
export class ConfirmDialog {
  name=inject(MAT_DIALOG_DATA); private ref=inject(MatDialogRef<ConfirmDialog>);
  close(value:boolean){this.ref.close(value);}
}
@Component({standalone:true,imports:[CommonModule,RouterLink],template:`<div class="profile-panel">
  <p class="section-label">Student directory</p><h1>Student profile</h1>
  @if(student){<h2>{{student.studentName}}</h2><dl><dt>Department</dt><dd>{{student.department}}</dd>
  <dt>Email</dt><dd>{{student.email}}</dd><dt>Marks</dt><dd>{{student.marks}}</dd></dl>}
  <p>{{message}}</p><a routerLink="/students">Back to students</a></div>`})
export class ProfileComponent implements OnInit {
  private route=inject(ActivatedRoute);private service=inject(StudentService);student?:Student;message='';
  ngOnInit(){this.route.paramMap.subscribe(p=>this.service.getStudentById(Number(p.get('id'))).subscribe({next:s=>this.student=s,error:()=>this.message='Student not found'}));}
}
@Component({standalone:true,imports:[CommonModule,FormsModule,ReactiveFormsModule,MatFormFieldModule,MatInputModule,MatButtonModule],
  template:`<h1>Student registration</h1>
  <form class="registration-form" [formGroup]="form" (ngSubmit)="submit()">
  @for(field of fields;track field){<mat-form-field><mat-label>{{labels[field]}}</mat-label><input matInput [formControlName]="field">
  @if(form.controls[field].invalid && form.controls[field].touched){<mat-error>Enter a valid {{field}}</mat-error>}</mat-form-field>}
  <button mat-raised-button>Register</button></form><p>{{message}}</p>
  <h2>Template-driven form</h2><form class="registration-form" #templateForm="ngForm" (ngSubmit)="preview(templateForm.value)">
  <input name="studentName" ngModel required minlength="2" placeholder="Name">
  <input name="roll" ngModel required pattern="[0-9]+" placeholder="Numeric roll number">
  <input name="email" ngModel required email placeholder="Email">
  <button [disabled]="templateForm.invalid">Preview</button></form><pre>{{previewData | json}}</pre>`})
export class RegistrationComponent {
  private fb=inject(FormBuilder);private service=inject(StudentService);
  form=this.fb.nonNullable.group({studentName:['',[Validators.required,Validators.minLength(2)]],
    department:['',Validators.required],email:['',[Validators.required,Validators.email]],
    marks:[0,[Validators.required,Validators.min(0),Validators.max(100)]]});
  fields=['studentName','department','email','marks'] as const;
  labels={studentName:'Student name',department:'Department',email:'Email',marks:'Marks'};
  message='';previewData:unknown;
  preview(data:unknown){this.previewData=data;}
  submit(){if(this.form.invalid){this.form.markAllAsTouched();return;}
    const v=this.form.getRawValue();this.service.addStudent({...v,marks:Number(v.marks)}).subscribe({next:()=>this.message='Registered',error:()=>this.message='Registration failed.'});}
}
