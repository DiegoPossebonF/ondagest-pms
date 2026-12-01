-- Normaliza strings vazias para NULL antes de criar os índices únicos.
-- Historicamente o campo não utilizado (cpf ou cnpj) era gravado como '' em vez
-- de NULL; isso quebraria a constraint UNIQUE.
UPDATE "Organization" SET "cpf" = NULL WHERE "cpf" = '';
UPDATE "Organization" SET "cnpj" = NULL WHERE "cnpj" = '';

-- CreateIndex
CREATE UNIQUE INDEX "Organization_cpf_key" ON "Organization"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "Organization_cnpj_key" ON "Organization"("cnpj");
