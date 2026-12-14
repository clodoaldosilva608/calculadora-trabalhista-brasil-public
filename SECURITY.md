# Política de segurança

## Reportar vulnerabilidade

Não abra issue pública com falha de segurança. Reporte em privado pelo
site https://clodoaldo.vercel.app (canal de contato do titular), com
descrição, impacto e passos de reprodução. Não inclua dados pessoais de
terceiros nem segredos reais no reporte.

## Escopo

Aplicação web Calculadora Trabalhista Brasil e este repositório. Chaves
`VITE_*` do Supabase são publishable (expostas no cliente por desenho) e
dependem das políticas de Row Level Security; reporte se encontrar acesso
indevido a dados, não a mera presença da chave pública.

## Prazo

Confirmação de recebimento em até 7 dias úteis e correção priorizada
conforme severidade. Não há programa de recompensa (bug bounty) no momento.
