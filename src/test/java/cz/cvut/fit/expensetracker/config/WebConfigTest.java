package cz.cvut.fit.expensetracker.config;

import cz.cvut.fit.expensetracker.controller.UserArgumentResolver;
import org.junit.jupiter.api.Test;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;

import java.util.ArrayList;

import static org.junit.jupiter.api.Assertions.*;

class WebConfigTest {
    @Test
    void testWebConfigCreation() {
        WebConfig webConfig = new WebConfig();
        assertNotNull(webConfig);
    }
    
    @Test
    void testArgumentResolvers() {
        WebConfig webConfig = new WebConfig();
        ArrayList<HandlerMethodArgumentResolver> resolvers = new ArrayList<>();
        
        webConfig.addArgumentResolvers(resolvers);
        
        assertEquals(1, resolvers.size());
        assertTrue(resolvers.get(0) instanceof UserArgumentResolver);
    }
}
