import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
interface Mark { studentId:number; marks:number; }
@Component({standalone:true,imports:[CommonModule,FormsModule],template:`<section class="directory"><h1>Marks management</h1><p>Review and record marks through the marks service.</p>
<form *ngIf="canWrite" (ngSubmit)="save()"><input type="number" name="studentId" [(ngModel)]="studentId" required min="1" placeholder="Student ID"><input type="number" name="marks" [(ngModel)]="value" required min="0" max="100" placeholder="Marks"><button>Save marks</button></form>
<p>{{message}}</p><table><thead><tr><th>Student ID</th><th>Marks</th></tr></thead><tbody><tr *ngFor="let m of rows"><td>{{m.studentId}}</td><td>{{m.marks}}</td></tr></tbody></table></section>`})
export class MarksComponent implements OnInit {
  private http=inject(HttpClient);rows:Mark[]=[];studentId=1;value=0;message='';canWrite=localStorage.getItem('sms-role')!=='STUDENT';
  ngOnInit(){this.load();}load(){this.http.get<Mark[]>('/api/marks').subscribe({next:r=>{this.rows=r;this.message='Loaded';},error:()=>this.message='Could not load marks.'});}
  save(){this.http.post('/api/marks',{studentId:Number(this.studentId),marks:Number(this.value)}).subscribe({next:()=>this.load(),error:()=>this.message='Save failed.'});}
}
