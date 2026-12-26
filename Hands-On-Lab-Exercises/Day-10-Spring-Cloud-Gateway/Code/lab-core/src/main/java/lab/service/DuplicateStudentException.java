package lab.service;


public class DuplicateStudentException extends RuntimeException {
    public DuplicateStudentException(String message) { super(message); }
}
