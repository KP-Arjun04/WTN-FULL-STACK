package lab.apps;


import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
@SpringBootApplication
@ComponentScan(basePackages={"lab.students","lab.service","lab.common","lab.events","lab.remote"})
@EntityScan("lab.data") @EnableJpaRepositories("lab.data")
@org.springframework.cloud.openfeign.EnableFeignClients(basePackages="lab.remote")
public class StudentServiceApp {
    public static void main(String[] args) { SpringApplication.run(StudentServiceApp.class,args); }
}
