package com.gaoyifeng.frp.app;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

/**
 * FRP管理系统启动类
 * 
 * @author gaoyifeng
 */
@SpringBootApplication(scanBasePackages = "com.gaoyifeng.frp")
public class FrpApplication {

    public static void main(String[] args) {
        SpringApplication.run(FrpApplication.class, args);
    }
}