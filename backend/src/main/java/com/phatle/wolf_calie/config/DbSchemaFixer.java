package com.phatle.wolf_calie.config;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class DbSchemaFixer {

    private static final Logger log = LoggerFactory.getLogger(DbSchemaFixer.class);
    private final JdbcTemplate jdbcTemplate;

    public DbSchemaFixer(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @PostConstruct
    public void fixSchema() {
        try {
            log.info("Fixing database schema for users table...");
            // Make old columns nullable if they exist, so that inserts without them don't fail
            jdbcTemplate.execute("ALTER TABLE users MODIFY password_hash VARCHAR(255) NULL");
            jdbcTemplate.execute("ALTER TABLE users MODIFY full_name VARCHAR(255) NULL");
            log.info("Successfully made old columns nullable.");
        } catch (Exception e) {
            log.warn("Could not modify old columns (they may not exist or are already modified).");
        }
    }
}
