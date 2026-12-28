package in.fieldmarket.auth;

import in.fieldmarket.shared.*;
import static in.fieldmarket.shared.Contracts.*;
import static in.fieldmarket.shared.Security.*;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private static final String TERMS_VERSION="1.0";
  private final JdbcTemplate db; private final Security security; private final ServiceClient services;
  private final BCryptPasswordEncoder passwords=new BCryptPasswordEncoder();
  public AuthController(JdbcTemplate db,Security security,ServiceClient services) {this.db=db;this.security=security;this.services=services;}
  private String email(String raw) {
    String value=required(raw,"Email",180).toLowerCase(Locale.ROOT);
    if(!value.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) throw fail(HttpStatus.BAD_REQUEST,"Enter a valid email");
    return value;
  }
  private Session session(Profile profile) {return new Session(security.issue(new Principal(profile.id(),profile.role())),profile);}
  @PostMapping("/register") @ResponseStatus(HttpStatus.CREATED) @Transactional
  Session register(@RequestBody Registration r) {
    if(!TERMS_VERSION.equals(r.termsVersion())) throw fail(HttpStatus.BAD_REQUEST,"Please accept the current Terms of Service");
    String name=required(r.name(),"Name",120), mail=email(r.email());
    String role=r.role()==null?"CUSTOMER":r.role().toUpperCase(Locale.ROOT);
    if(!Set.of("FARMER","CUSTOMER","RETAILER","WHOLESALER").contains(role)) throw fail(HttpStatus.BAD_REQUEST,"Invalid account type");
    if(r.password()==null || r.password().length()<8 || r.password().getBytes(StandardCharsets.UTF_8).length>72)
      throw fail(HttpStatus.BAD_REQUEST,"Password must be at least 8 characters and at most 72 bytes");
    String location=r.location();
    if(location!=null && location.length()>180) throw fail(HttpStatus.BAD_REQUEST,"Location is too long");
    String id=UUID.randomUUID().toString();
    try { db.update("INSERT INTO auth_accounts(id,email,password_hash,role) VALUES(?,?,?,?)",id,mail,passwords.encode(r.password()),role); }
    catch(DuplicateKeyException e) {throw fail(HttpStatus.CONFLICT,"An account with this email already exists");}
    db.update("INSERT INTO auth_terms_acceptances(account_id,terms_version) VALUES(?,?)",id,TERMS_VERSION);
    Profile profile=services.post("FARMER","/internal/profiles",new Profile(id,name,mail,role,location,null),Profile.class);
    return session(profile);
  }
  @PostMapping("/login") Session login(@RequestBody Login r) {
    if(r.email()==null || r.password()==null) throw fail(HttpStatus.UNAUTHORIZED,"Invalid email or password");
    var rows=db.queryForList("SELECT id,password_hash FROM auth_accounts WHERE email=?",r.email().trim().toLowerCase(Locale.ROOT));
    if(rows.isEmpty() || !passwords.matches(r.password(),(String)rows.get(0).get("password_hash"))) throw fail(HttpStatus.UNAUTHORIZED,"Invalid email or password");
    return session(services.get("FARMER","/internal/profiles/"+rows.get(0).get("id"),Profile.class));
  }
}
