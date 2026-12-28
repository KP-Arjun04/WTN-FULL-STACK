package in.fieldmarket.shared;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import static in.fieldmarket.shared.Contracts.*;

@Component
public class Security {
  private final byte[] secret;
  private final String internalKey;
  private final ObjectMapper json;
  public Security(ObjectMapper json,@Value("${app.jwt-secret:${APP_JWT_SECRET:fieldmarket-local-jwt-secret-change-before-production}}") String secret,
                  @Value("${app.internal-key:${APP_INTERNAL_KEY:fieldmarket-local-internal-key-change-before-production}}") String internalKey) {
    if(secret.length()<32 || internalKey.length()<32) throw new IllegalArgumentException("Service keys must be at least 32 characters");
    this.secret=secret.getBytes(StandardCharsets.UTF_8);this.internalKey=internalKey;this.json=json;
  }
  public static ResponseStatusException fail(HttpStatus status,String message) { return new ResponseStatusException(status,message); }
  public static String required(String s,String name,int max) {
    if(s==null || s.isBlank() || s.trim().length()>max) throw fail(HttpStatus.BAD_REQUEST,name+" is required and must be at most "+max+" characters");
    return s.trim();
  }
  public static boolean equal(String a,String b) {
    return a!=null && b!=null && MessageDigest.isEqual(a.getBytes(StandardCharsets.UTF_8),b.getBytes(StandardCharsets.UTF_8));
  }
  public static String hmac(byte[] secret,byte[] value) {
    try { Mac mac=Mac.getInstance("HmacSHA256");mac.init(new SecretKeySpec(secret,"HmacSHA256"));return HexFormat.of().formatHex(mac.doFinal(value)); }
    catch(Exception e) { throw new IllegalStateException(e); }
  }
  private byte[] sign(String s) {
    return HexFormat.of().parseHex(hmac(secret,s.getBytes(StandardCharsets.UTF_8)));
  }
  public String issue(Principal p) {
    try {
      var b64=Base64.getUrlEncoder().withoutPadding();
      String head=b64.encodeToString("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));
      String body=b64.encodeToString(json.writeValueAsBytes(Map.of("sub",p.id(),"role",p.role(),"exp",Instant.now().plusSeconds(86400).getEpochSecond())));
      String content=head+"."+body;return content+"."+b64.encodeToString(sign(content));
    } catch(Exception e) { throw new IllegalStateException(e); }
  }
  public Principal current(String authorization) {
    try {
      if(authorization==null || !authorization.startsWith("Bearer ")) throw new IllegalArgumentException();
      String[] parts=authorization.substring(7).split("\\.");
      if(parts.length!=3 || !MessageDigest.isEqual(sign(parts[0]+"."+parts[1]),Base64.getUrlDecoder().decode(parts[2]))) throw new IllegalArgumentException();
      var claims=json.readTree(Base64.getUrlDecoder().decode(parts[1]));
      if(claims.path("exp").asLong()<=Instant.now().getEpochSecond()) throw new IllegalArgumentException();
      String id=claims.path("sub").asText(),role=claims.path("role").asText();
      if(id.isBlank() || !Set.of("FARMER","CUSTOMER","RETAILER","WHOLESALER").contains(role)) throw new IllegalArgumentException();
      return new Principal(id,role);
    } catch(Exception e) { throw fail(HttpStatus.UNAUTHORIZED,"Please sign in again"); }
  }
  public Principal farmer(String auth) {
    var p=current(auth);if(!p.role().equals("FARMER")) throw fail(HttpStatus.FORBIDDEN,"Farmer account required");return p;
  }
  public String internalKey() { return internalKey; }
  public void internal(String supplied) {
    if(!equal(internalKey,supplied)) throw fail(HttpStatus.FORBIDDEN,"Internal access denied");
  }
}
