package in.fieldmarket.product;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import java.math.BigDecimal;
@Component
@ConditionalOnProperty(name="app.seed-demo",havingValue="true")
public class SeedCatalog implements CommandLineRunner {
  private final JdbcTemplate db;
  public SeedCatalog(JdbcTemplate db) {this.db=db;}
  public void run(String... args) {
    if(db.queryForObject("SELECT COUNT(*) FROM catalog_products",Integer.class)>0) return;
    String[][] items={{"Sona masoori rice","Rice","78","kg","false"},{"Alphonso mangoes","Fruits","145","kg","false"},{"Baby spinach","Vegetables","38","bunch","true"},{"Red onion","Vegetables","32","kg","false"},{"Little millet","Grains","96","kg","true"},{"Country tomatoes","Vegetables","42","kg","false"},{"Sweet guava","Fruits","68","kg","false"},{"Tur dal","Pulses","132","kg","false"}};
    for(int i=0;i<items.length;i++){String[] p=items[i];db.update("INSERT INTO catalog_products(farmer_id,name,category,price,unit,organic,active) VALUES(?,?,?,?,?,?,TRUE)","sample-farm-"+(i+1),p[0],p[1],new BigDecimal(p[2]),p[3],Boolean.parseBoolean(p[4]));}
  }
}
