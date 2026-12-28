package in.fieldmarket.inventory;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
@Component
@ConditionalOnProperty(name="app.seed-demo",havingValue="true")
public class SeedStock implements CommandLineRunner {
  private final JdbcTemplate db;
  public SeedStock(JdbcTemplate db) {this.db=db;}
  public void run(String... args) {
    int[] quantities={180,42,64,320,85,96,53,72};
    for(int i=0;i<quantities.length;i++) if(db.queryForObject("SELECT COUNT(*) FROM inventory_stock WHERE product_id=?",Integer.class,i+1)==0)
      db.update("INSERT INTO inventory_stock(product_id,quantity,farmer_id) VALUES(?,?,?)",i+1,quantities[i],"sample-farm-"+(i+1));
  }
}
