import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
export interface Student { studentId?: number; studentName: string; department: string; email: string; marks: number; }
@Injectable({providedIn:'root'})
export class StudentService {
  private url='/api/students';
  constructor(private http:HttpClient) {}
  getStudents():Observable<Student[]> { return this.http.get<Student[]>(this.url); }
  getStudentById(id:number):Observable<Student> { return this.http.get<Student>(this.url+'/'+id); }
  addStudent(s:Student):Observable<Student> { return this.http.post<Student>(this.url,s); }
  updateStudent(id:number,s:Student):Observable<Student> { return this.http.put<Student>(this.url+'/'+id,s); }
  deleteStudent(id:number):Observable<void> { return this.http.delete<void>(this.url+'/'+id); }
}
