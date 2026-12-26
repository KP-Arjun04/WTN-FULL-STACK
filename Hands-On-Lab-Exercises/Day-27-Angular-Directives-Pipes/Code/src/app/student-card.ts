import { Component, Input, Output, EventEmitter, OnChanges, OnInit, DoCheck, AfterContentInit,
  AfterContentChecked, AfterViewInit, AfterViewChecked, OnDestroy, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Student } from './student.service';
@Component({selector:'student-card',standalone:true,imports:[CommonModule],
  template:`<article><h3>{{student.studentName | uppercase}}</h3>
  <p [ngClass]="{'pass':student.marks >= 50}" [ngStyle]="{'font-weight':'bold'}">{{student.department | lowercase}} · {{student.marks | number:'1.0-1'}}</p>
  <button (click)="selected.emit(student)">Select</button>
  @if(trace){<details open><summary>Lifecycle log</summary><ol>@for(hook of traceLog;track hook){<li>{{hook}}</li>}</ol></details>}</article>`})
export class StudentCard implements OnChanges, OnInit, DoCheck, AfterContentInit, AfterContentChecked, AfterViewInit, AfterViewChecked, OnDestroy {
  @Input({required:true}) student!:Student;
  @Output() selected=new EventEmitter<Student>();
  @Input() trace=false;
  traceLog:string[]=[];
  private seen=new Set<string>();
  private log(hook:string) {
    if(!this.trace)return;
    console.log(hook);
    if(!this.seen.has(hook)){this.seen.add(hook);queueMicrotask(()=>this.traceLog.push(hook));}
  }
  ngOnChanges(changes:SimpleChanges){this.log('ngOnChanges');}
  ngOnInit(){this.log('ngOnInit');}
  ngDoCheck(){this.log('ngDoCheck');}
  ngAfterContentInit(){this.log('ngAfterContentInit');}
  ngAfterContentChecked(){this.log('ngAfterContentChecked');}
  ngAfterViewInit(){this.log('ngAfterViewInit');}
  ngAfterViewChecked(){this.log('ngAfterViewChecked');}
  ngOnDestroy(){this.log('ngOnDestroy');}
}
