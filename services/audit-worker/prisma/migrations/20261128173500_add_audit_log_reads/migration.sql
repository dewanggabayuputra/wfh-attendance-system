CREATE TABLE "audit_log_reads" (
    "user_id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "read_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_log_reads_pkey" PRIMARY KEY ("user_id", "event_id"),
    CONSTRAINT "audit_log_reads_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "audit_logs"("event_id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "audit_log_reads_user_id_idx" ON "audit_log_reads"("user_id");
