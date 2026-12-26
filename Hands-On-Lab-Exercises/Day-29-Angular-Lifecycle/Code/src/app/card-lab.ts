import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { StudentCard } from './student-card';
import { Student, StudentService } from './student.service';

@Component({
  standalone:true, imports:[StudentCard,RouterLink],
  template:`<div class="card-lab">
    <p class="section-label">Angular practice</p>
    <h1>{{trace ? 'Component lifecycle' : 'Component communication'}}</h1>
    <p>{{trace ? 'The first card records each lifecycle hook as it runs.' : 'Select a card to send its student to the parent component.'}}</p>
    @if(selected){<p class="selection">Selected student: {{selected.studentName}}</p>}
    <div class="card-grid">
      @for(s of displayed;track s.studentId){
        <student-card [student]="s" [trace]="trace" (selected)="selected=$event"/>
      }
    </div>
    <p>{{message}}</p><a routerLink="/students">Back to dashboard</a>
  </div>`
})
export class CardLabComponent {
  private route=inject(ActivatedRoute);
  private service=inject(StudentService);
  trace=!!this.route.snapshot.data['trace'];
  displayed:Student[]=[];
  selected?:Student;
  message='Loading students…';
  constructor(){
    this.service.getStudents().subscribe({
      next:students=>{this.displayed=this.trace?students.slice(0,1):students;this.message='';},
      error:()=>this.message='Could not load students.'
    });
  }
}
