ALTER TABLE review ADD COLUMN genres TEXT[] NOT NULL DEFAULT '{}';

CREATE TABLE review_credit (
    review_id BIGINT       NOT NULL,
    position  INTEGER      NOT NULL,
    role      VARCHAR(50)  NOT NULL,
    name      VARCHAR(200) NOT NULL,
    CONSTRAINT pk_review_credit PRIMARY KEY (review_id, position),
    CONSTRAINT fk_review_credit_review FOREIGN KEY (review_id) REFERENCES review (id) ON DELETE CASCADE
);
