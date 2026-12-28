package in.fieldmarket.shared;

import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.*;
import org.springframework.web.server.ResponseStatusException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;

@Component
public class ServiceClient {
  private static final Map<String,Integer> PORTS=Map.of("AUTH",8081,"FARMER",8082,"PRODUCT",8083,"INVENTORY",8084,"ORDER",8085,"PAYMENT",8086,"NOTIFICATION",8087);
  private final Environment env; private final Security security; private final RestClient http=RestClient.create();
  public ServiceClient(Environment env,Security security) { this.env=env;this.security=security; }
  public String base(String service) {
    String value=env.getProperty(service+"_SERVICE_URL","http://localhost:"+PORTS.get(service)).replaceAll("/$","");
    return value.startsWith("http://")||value.startsWith("https://")?value:"http://"+value;
  }
  public <T> T get(String service,String path,Class<T> type) { return exchange("GET",service,path,null,body->body.body(type)); }
  public <T> T get(String service,String path,ParameterizedTypeReference<T> type) { return exchange("GET",service,path,null,body->body.body(type)); }
  public <T> T post(String service,String path,Object data,Class<T> type) { return exchange("POST",service,path,data,body->body.body(type)); }
  public <T> T put(String service,String path,Object data,Class<T> type) { return exchange("PUT",service,path,data,body->body.body(type)); }
  public <T> T post(String service,String path,Object data,ParameterizedTypeReference<T> type) { return exchange("POST",service,path,data,body->body.body(type)); }
  private interface Reader<T> { T read(RestClient.ResponseSpec body); }
  private <T> T exchange(String method,String service,String path,Object data,Reader<T> reader) {
    try {
      var req=http.method(org.springframework.http.HttpMethod.valueOf(method)).uri(base(service)+path).header("X-Internal-Key",security.internalKey());
      if(data!=null) req.body(data);
      return reader.read(req.retrieve());
    } catch(RestClientResponseException e) {
      String message=service+" service rejected the request";
      try {
        var node=new ObjectMapper().readTree(e.getResponseBodyAsString()).path("message");
        if(node.isTextual()&&!node.asText().isBlank()) message=node.asText();
      } catch(Exception ignored) {}
      throw new ResponseStatusException(e.getStatusCode(),message);
    } catch(RestClientException e) { throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,service+" service is unavailable"); }
  }
}
