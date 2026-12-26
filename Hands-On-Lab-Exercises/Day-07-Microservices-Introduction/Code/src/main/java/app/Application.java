package app;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
@SpringBootApplication(scanBasePackages={"lab.students","lab.service","lab.common","lab.courses","lab.departments","lab.marks","lab.events"})
@EntityScan("lab.data")
@EnableJpaRepositories("lab.data")
public class Application {
  public static void main(String[] args) { SpringApplication.run(Application.class,args); }
}
