package in.fieldmarket.farmer;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

@Component
@ConditionalOnProperty(name="app.seed-demo",havingValue="true")
public class SeedProfiles implements CommandLineRunner {
  private final JdbcTemplate db;
  public SeedProfiles(JdbcTemplate db) {this.db=db;}
  public void run(String... args) {
    String[] farms={"Lakshmi & Sons","Aarav Patil","Green Acre Collective","Mohan Kisan","Earth & Grain Farm","Savitri Devi","Nandini Orchard","Bharat Deshmukh"};
    for(int i=0;i<farms.length;i++) {
      String id="sample-farm-"+(i+1);
      if(db.queryForObject("SELECT COUNT(*) FROM farmer_profiles WHERE id=?",Integer.class,id)==0)
        db.update("INSERT INTO farmer_profiles(id,name,email,role) VALUES(?,?,?,'FARMER')",id,farms[i],"sample"+i+"@fieldmarket.local");
    }
  }
}
