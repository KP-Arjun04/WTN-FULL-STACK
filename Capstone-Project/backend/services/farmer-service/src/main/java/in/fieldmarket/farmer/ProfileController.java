package in.fieldmarket.farmer;

import in.fieldmarket.shared.Security;
import static in.fieldmarket.shared.Security.*;
import static in.fieldmarket.shared.Contracts.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

@RestController
public class ProfileController {
  private final JdbcTemplate db; private final Security security;
  public ProfileController(JdbcTemplate db,Security security) {this.db=db;this.security=security;}
  private Profile find(String id) {
    var rows=db.query("SELECT * FROM farmer_profiles WHERE id=?",(rs,n)->new Profile(rs.getString("id"),rs.getString("name"),rs.getString("email"),rs.getString("role"),rs.getString("location"),rs.getString("bio")),id);
    if(rows.isEmpty()) throw fail(HttpStatus.NOT_FOUND,"Profile not found"); return rows.get(0);
  }
  @PostMapping("/internal/profiles") Profile create(@RequestBody Profile p) {
    db.update("INSERT INTO farmer_profiles(id,name,email,role,location,bio) VALUES(?,?,?,?,?,?)",p.id(),p.name(),p.email(),p.role(),p.location(),p.bio());return find(p.id());
  }
  @GetMapping("/internal/profiles/{id}") Profile internal(@PathVariable String id) {return find(id);}
  @GetMapping("/api/me") Profile me(@RequestHeader(value="Authorization",required=false) String auth) {return find(security.current(auth).id());}
  @PatchMapping("/api/me") Profile update(@RequestHeader(value="Authorization",required=false) String auth,@RequestBody ProfileEdit p) {
    var principal=security.current(auth); String name=required(p.name(),"Name",120);
    if(p.location()!=null && p.location().length()>180 || p.bio()!=null && p.bio().length()>1000) throw fail(HttpStatus.BAD_REQUEST,"Profile details are too long");
    db.update("UPDATE farmer_profiles SET name=?,location=?,bio=? WHERE id=?",name,p.location(),p.bio(),principal.id());return find(principal.id());
  }
}
