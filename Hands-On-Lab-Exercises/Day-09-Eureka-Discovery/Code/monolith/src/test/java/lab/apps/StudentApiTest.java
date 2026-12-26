package lab.apps;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest @AutoConfigureMockMvc @Transactional
class StudentApiTest {
    @Autowired MockMvc mvc;
    @Test void createAndList() throws Exception {
        mvc.perform(post("/students").contentType(MediaType.APPLICATION_JSON)
            .content("{\"studentName\":\"Maya\",\"department\":\"Computing\",\"email\":\"maya@example.com\",\"marks\":82}"))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.studentId").isNumber());
        mvc.perform(get("/students")).andExpect(status().isOk())
            .andExpect(jsonPath("$[0].studentName").value("Maya"));
    }
    @Test void rejectsInvalidInput() throws Exception {
        mvc.perform(post("/students").contentType(MediaType.APPLICATION_JSON)
            .content("{\"studentName\":\"\",\"department\":\"Computing\",\"email\":\"bad\",\"marks\":101}"))
            .andExpect(status().isBadRequest());
    }
    @Test void documentsApi() throws Exception {
        mvc.perform(get("/v3/api-docs")).andExpect(status().isOk())
            .andExpect(jsonPath("$.paths['/students'].post").exists());
    }
    @Test void linksStudentRelationships() throws Exception {
        String json="{\"studentName\":\"Sara\",\"department\":\"Science\",\"email\":\"sara@example.com\",\"marks\":90}";
        String body=mvc.perform(post("/students").contentType(MediaType.APPLICATION_JSON).content(json))
            .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long id=new com.fasterxml.jackson.databind.ObjectMapper().readTree(body).get("studentId").asLong();
        mvc.perform(put("/relationships/students/"+id+"/address").contentType(MediaType.APPLICATION_JSON)
            .content("{\"city\":\"Pune\",\"street\":\"Main Road\"}"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.address.city").value("Pune"));
    }
    @Test void updatesFiltersAndDeletes() throws Exception {
        String json="{\"studentName\":\"Arun\",\"department\":\"Design\",\"email\":\"arun@example.com\",\"marks\":75}";
        String response=mvc.perform(post("/students").contentType(MediaType.APPLICATION_JSON).content(json))
            .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long id=new com.fasterxml.jackson.databind.ObjectMapper().readTree(response).get("studentId").asLong();
        mvc.perform(get("/students/filter").param("department","Design")).andExpect(jsonPath("$[0].studentName").value("Arun"));
        mvc.perform(get("/students/qualified").param("minimum","70").param("department","Design"))
            .andExpect(jsonPath("$[0].marks").value(75));
        mvc.perform(put("/students/"+id).contentType(MediaType.APPLICATION_JSON)
            .content(json.replace("75","90"))).andExpect(status().isOk()).andExpect(jsonPath("$.marks").value(90));
        mvc.perform(get("/students/page").param("page","0").param("size","5").param("sort","marks"))
            .andExpect(status().isOk());
        mvc.perform(delete("/students/"+id)).andExpect(status().isNoContent());
        mvc.perform(get("/students/"+id)).andExpect(status().isNotFound());
    }
}
