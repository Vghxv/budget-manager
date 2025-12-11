package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.MethodParameter;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.ModelAndViewContainer;

import java.lang.reflect.Method;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserArgumentResolverTest {
    private UserArgumentResolver resolver;
    private MethodParameter methodParameter;
    private ModelAndViewContainer mavContainer;
    private NativeWebRequest webRequest;
    private WebDataBinderFactory binderFactory;
    
    @BeforeEach
    void setUp() throws NoSuchMethodException {
        resolver = new UserArgumentResolver();
        
        // Create a test method with @CurrentUser parameter
        Method testMethod = TestController.class.getMethod("testMethod", Long.class);
        assertNotNull(testMethod);
        methodParameter = new MethodParameter(testMethod, 0);
        
        mavContainer = new ModelAndViewContainer();
        webRequest = mock(NativeWebRequest.class);
        binderFactory = mock(WebDataBinderFactory.class);
    }
    
    @Test
    void testSupportsParameter_WithCurrentUserAnnotation() {
        assertNotNull(methodParameter);
        assertTrue(resolver.supportsParameter(methodParameter));
    }
    
    @Test
    void testSupportsParameter_WithoutCurrentUserAnnotation() throws NoSuchMethodException {
        Method methodWithoutAnnotation = TestController.class.getMethod("methodWithoutAnnotation", String.class);
        assertNotNull(methodWithoutAnnotation);
        MethodParameter paramWithoutAnnotation = new MethodParameter(methodWithoutAnnotation, 0);
        
        assertFalse(resolver.supportsParameter(paramWithoutAnnotation));
    }
    
    @Test
    @SuppressWarnings("null")
    void testResolveArgument_WithUserPrincipal() {
        UserPrincipal userPrincipal = new UserPrincipal(123L, "testuser", 1);
        Authentication authentication = mock(Authentication.class);
        SecurityContext securityContext = mock(SecurityContext.class);
        
        SecurityContextHolder.setContext(securityContext);
        when(securityContext.getAuthentication()).thenReturn(authentication);
        when(authentication.getPrincipal()).thenReturn(userPrincipal);
        
        assertNotNull(methodParameter);
        assertNotNull(webRequest);
        Object result = resolver.resolveArgument(methodParameter, mavContainer, webRequest, binderFactory);
        
        assertNotNull(result);
        assertNotNull(userPrincipal);
        assertEquals(123L, result);
    }
    
    @Test
    @SuppressWarnings("null")
    void testResolveArgument_WithoutAuthentication() {
        SecurityContext securityContext = mock(SecurityContext.class);
        SecurityContextHolder.setContext(securityContext);
        when(securityContext.getAuthentication()).thenReturn(null);
        
        assertNotNull(methodParameter);
        assertNotNull(webRequest);
        Object result = resolver.resolveArgument(methodParameter, mavContainer, webRequest, binderFactory);
        
        assertNull(result);
    }
    
    @Test
    @SuppressWarnings("null")
    void testResolveArgument_WithNonUserPrincipal() {
        Authentication authentication = mock(Authentication.class);
        SecurityContext securityContext = mock(SecurityContext.class);
        
        SecurityContextHolder.setContext(securityContext);
        when(securityContext.getAuthentication()).thenReturn(authentication);
        when(authentication.getPrincipal()).thenReturn("not a UserPrincipal");
        
        assertNotNull(methodParameter);
        assertNotNull(webRequest);
        Object result = resolver.resolveArgument(methodParameter, mavContainer, webRequest, binderFactory);
        
        assertNull(result);
        assertNotNull(authentication);
    }
    
    // Helper test controller class
    static class TestController {
        public void testMethod(@CurrentUser Long userId) {
        }
        
        public void methodWithoutAnnotation(String param) {
        }
    }
}
