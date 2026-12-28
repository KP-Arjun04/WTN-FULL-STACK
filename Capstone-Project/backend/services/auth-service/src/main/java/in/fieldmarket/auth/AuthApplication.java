package in.fieldmarket.auth;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;



@SpringBootApplication(scanBasePackages={"in.fieldmarket.shared","in.fieldmarket.auth"})

public class AuthApplication {
  public static void main(String[] args) { SpringApplication.run(AuthApplication.class,args); }
}
