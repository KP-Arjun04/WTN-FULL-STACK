package lab.apps;


import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
@SpringBootApplication
@ComponentScan(basePackages={"lab.students","lab.courses","lab.marks","lab.departments","lab.service","lab.common","lab.events"})
@EntityScan("lab.data") @EnableJpaRepositories("lab.data")

public class Monolith {
    public static void main(String[] args) { SpringApplication.run(Monolith.class,args); }
}
