package in.fieldmarket.product;

import in.fieldmarket.shared.*;
import in.fieldmarket.shared.Security;
import static in.fieldmarket.shared.Contracts.*;
import static in.fieldmarket.shared.Security.*;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.CacheControl;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.sql.Statement;
import java.util.*;

@RestController
public class CatalogController {
  private static final List<String> CATEGORIES=List.of("Rice","Wheat","Vegetables","Fruits","Grains","Pulses","Other");
  private static final String COLUMNS="id,farmer_id,name,category,price,unit,organic,active,(image_data IS NOT NULL) AS has_image";
  private final JdbcTemplate db; private final Security security; private final ServiceClient services;
  public CatalogController(JdbcTemplate db,Security security,ServiceClient services) {this.db=db;this.security=security;this.services=services;}
  private CatalogItem map(java.sql.ResultSet rs,int n) throws java.sql.SQLException {
    return new CatalogItem(rs.getLong("id"),rs.getString("name"),rs.getString("category"),rs.getBigDecimal("price"),rs.getString("unit"),rs.getBoolean("organic"),rs.getBoolean("active"),rs.getString("farmer_id"),rs.getBoolean("has_image"));
  }
  private CatalogItem item(long id) {
    var rows=db.query("SELECT "+COLUMNS+" FROM catalog_products WHERE id=?",this::map,id);
    if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"Product not found");return rows.get(0);
  }
  private Listing validate(Listing p) {
    required(p.name(),"Product name",180);
    if(!CATEGORIES.contains(p.category())) throw fail(HttpStatus.BAD_REQUEST,"Choose a valid category");
    if(p.price()==null || p.price().signum()<=0 || p.price().scale()>2 || p.price().compareTo(new BigDecimal("99999999.99"))>0) throw fail(HttpStatus.BAD_REQUEST,"Invalid price");
    if(p.stock()==null || p.stock()<0 || p.stock()>1000000) throw fail(HttpStatus.BAD_REQUEST,"Invalid stock");
    if(!Set.of("kg","quintal","bunch","piece","dozen").contains(p.unit()==null?"":p.unit())) throw fail(HttpStatus.BAD_REQUEST,"Invalid unit");
    if(p.imageData()!=null && !p.imageData().isEmpty()) decodeImage(p.imageData());
    return p;
  }
  private byte[] decodeImage(String data) {
    if(data.length()>2800000) throw fail(HttpStatus.BAD_REQUEST,"Photo must be under 2 MB");
    String[] parts=data.split(",",2);
    if(parts.length!=2 || !Set.of("data:image/jpeg;base64","data:image/png;base64","data:image/webp;base64").contains(parts[0]))
      throw fail(HttpStatus.BAD_REQUEST,"Use a JPEG, PNG or WebP photo");
    byte[] bytes;
    try {bytes=Base64.getDecoder().decode(parts[1]);} catch(IllegalArgumentException e) {throw fail(HttpStatus.BAD_REQUEST,"Invalid photo");}
    boolean jpeg=bytes.length>=3 && (bytes[0]&255)==255 && (bytes[1]&255)==216 && (bytes[2]&255)==255;
    boolean png=bytes.length>=8 && (bytes[0]&255)==137 && bytes[1]==80 && bytes[2]==78 && bytes[3]==71 && bytes[4]==13 && bytes[5]==10 && bytes[6]==26 && bytes[7]==10;
    boolean webp=bytes.length>=12 && bytes[0]==82 && bytes[1]==73 && bytes[2]==70 && bytes[3]==70 && bytes[8]==87 && bytes[9]==69 && bytes[10]==66 && bytes[11]==80;
    if(bytes.length>2097152 || !(parts[0].startsWith("data:image/jpeg")&&jpeg || parts[0].startsWith("data:image/png")&&png || parts[0].startsWith("data:image/webp")&&webp))
      throw fail(HttpStatus.BAD_REQUEST,"Invalid photo or photo exceeds 2 MB");
    return bytes;
  }
  private List<Product> enrich(List<CatalogItem> items) {
    if(items.isEmpty()) return List.of();
    var ids=items.stream().map(CatalogItem::id).toList();
    List<Stock> stock=services.post("INVENTORY","/internal/stock/batch",ids,new ParameterizedTypeReference<List<Stock>>(){});
    Map<Long,Integer> quantities=new HashMap<>(); for(var s:stock) quantities.put(s.productId(),s.quantity());
    Map<String,Profile> profiles=new HashMap<>(); List<Product> result=new ArrayList<>();
    for(var p:items) {
      Profile f=profiles.computeIfAbsent(p.farmerId(),id->services.get("FARMER","/internal/profiles/"+id,Profile.class));
      result.add(new Product(p.id(),p.name(),p.category(),p.price(),p.unit(),quantities.getOrDefault(p.id(),0),f.location(),p.organic(),p.active(),p.farmerId(),f.name(),f.bio(),p.hasImage()));
    }
    return result;
  }
  @GetMapping("/api/categories") List<String> categories() {return CATEGORIES;}
  @GetMapping("/api/products") List<Product> search(@RequestParam(required=false) String q,@RequestParam(required=false) String category,
      @RequestParam(required=false) BigDecimal min,@RequestParam(required=false) BigDecimal max,@RequestParam(required=false) Boolean organic) {
    String sql="SELECT "+COLUMNS+" FROM catalog_products WHERE active=TRUE"; List<Object> args=new ArrayList<>();
    if(q!=null&&!q.isBlank()) {sql+=" AND (LOWER(name) LIKE ? OR LOWER(category) LIKE ?)";String term="%"+q.toLowerCase(Locale.ROOT)+"%";args.add(term);args.add(term);}
    if(category!=null&&!category.isBlank()){sql+=" AND category=?";args.add(category);}
    if(min!=null){sql+=" AND price>=?";args.add(min);} if(max!=null){sql+=" AND price<=?";args.add(max);}
    if(organic!=null){sql+=" AND organic=?";args.add(organic);}
    return enrich(db.query(sql+" ORDER BY id",this::map,args.toArray()));
  }
  @GetMapping("/api/products/{id}") Product get(@PathVariable long id) {
    var p=item(id);if(!p.active()) throw fail(HttpStatus.NOT_FOUND,"Product not found");return enrich(List.of(p)).get(0);
  }
  @GetMapping("/api/products/{id}/image") ResponseEntity<byte[]> image(@PathVariable long id) {
    if(!item(id).active()) throw fail(HttpStatus.NOT_FOUND,"Photo not found");
    String data=db.queryForObject("SELECT image_data FROM catalog_products WHERE id=?",String.class,id);
    if(data==null) throw fail(HttpStatus.NOT_FOUND,"Photo not found");
    String type=data.substring(5,data.indexOf(';'));
    return ResponseEntity.ok().cacheControl(CacheControl.noStore()).contentType(MediaType.parseMediaType(type)).body(decodeImage(data));
  }
  @GetMapping("/internal/products/{id}") CatalogItem internal(@PathVariable long id) {return item(id);}
  @GetMapping("/internal/farmers/{id}/products") List<Product> farmerProducts(@PathVariable String id) {
    return enrich(db.query("SELECT "+COLUMNS+" FROM catalog_products WHERE farmer_id=? ORDER BY id",this::map,id));
  }
  @GetMapping("/api/me/products") List<Product> mine(@RequestHeader(value="Authorization",required=false) String auth) {
    String id=security.farmer(auth).id();return enrich(db.query("SELECT "+COLUMNS+" FROM catalog_products WHERE farmer_id=? ORDER BY id DESC",this::map,id));
  }
  @PostMapping("/api/products") @ResponseStatus(HttpStatus.CREATED) @Transactional
  Product create(@RequestHeader(value="Authorization",required=false) String auth,@RequestBody Listing body) {
    String farmer=security.farmer(auth).id(); Listing p=validate(body); var key=new GeneratedKeyHolder();
    db.update(con->{var st=con.prepareStatement("INSERT INTO catalog_products(farmer_id,name,category,price,unit,organic,active) VALUES(?,?,?,?,?,?,?)",Statement.RETURN_GENERATED_KEYS);
      Object[] args={farmer,p.name().trim(),p.category(),p.price(),p.unit(),Boolean.TRUE.equals(p.organic()),p.active()==null||p.active()};
      for(int i=0;i<args.length;i++) st.setObject(i+1,args[i]);return st;},key);
    long id=Objects.requireNonNull(key.getKey()).longValue();
    if(p.imageData()!=null&&!p.imageData().isEmpty()) db.update("UPDATE catalog_products SET image_data=? WHERE id=?",p.imageData(),id);
    services.put("INVENTORY","/internal/stock/"+id,new StockUpdate(id,p.stock(),farmer,null),Stock.class);
    return enrich(List.of(item(id))).get(0);
  }
  @PatchMapping("/api/products/{id}") @Transactional
  Product update(@RequestHeader(value="Authorization",required=false) String auth,@PathVariable long id,@RequestBody Listing body) {
    String farmer=security.farmer(auth).id(); Listing p=validate(body);
    if(p.expectedStock()==null) throw fail(HttpStatus.BAD_REQUEST,"Expected stock is required for listing updates");
    if(!item(id).farmerId().equals(farmer)) throw fail(HttpStatus.NOT_FOUND,"Listing not found");
    db.update("UPDATE catalog_products SET name=?,category=?,price=?,unit=?,organic=?,active=? WHERE id=?",p.name().trim(),p.category(),p.price(),p.unit(),Boolean.TRUE.equals(p.organic()),p.active()==null||p.active(),id);
    if(p.imageData()!=null) db.update("UPDATE catalog_products SET image_data=? WHERE id=?",p.imageData().isEmpty()?null:p.imageData(),id);
    services.put("INVENTORY","/internal/stock/"+id,new StockUpdate(id,p.stock(),farmer,p.expectedStock()),Stock.class);
    return enrich(List.of(item(id))).get(0);
  }
}
