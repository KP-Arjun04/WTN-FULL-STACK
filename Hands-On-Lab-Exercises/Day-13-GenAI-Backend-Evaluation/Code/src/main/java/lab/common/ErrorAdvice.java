package lab.common;


import lab.service.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import java.util.Map;
@RestControllerAdvice public class ErrorAdvice {
    @ExceptionHandler(StudentNotFoundException.class)
    public ResponseEntity<?> missing(RuntimeException e) { return response(404,e.getMessage()); }
    @ExceptionHandler(DuplicateStudentException.class)
    public ResponseEntity<?> duplicate(RuntimeException e) { return response(409,e.getMessage()); }
    @ExceptionHandler({InvalidMarksException.class,IllegalArgumentException.class})
    public ResponseEntity<?> invalid(RuntimeException e) { return response(400,e.getMessage()); }
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> validation(MethodArgumentNotValidException e) {
        return response(400,e.getBindingResult().getFieldErrors().stream().map(f->f.getField()+": "+f.getDefaultMessage()).toList().toString());
    }
    private ResponseEntity<?> response(int status,String message) { return ResponseEntity.status(status).body(Map.of("message",message)); }
}
