package school.sptech.bruvifit_app.alerta;

import com.resend.Resend;
import com.resend.core.exception.ResendException;
import com.resend.services.emails.model.CreateEmailOptions;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

@Service
public class ResendEmailService {
    private static final Logger log = LoggerFactory.getLogger(ResendEmailService.class);
    private final String apiKey;
    private final String remetente;

    public ResendEmailService(@Value("${resend.api-key:}") String apiKey,
                              @Value("${resend.from:onboarding@resend.dev}") String remetente) {
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.remetente = remetente == null ? "" : remetente.trim();
    }

    public boolean enviarAlertaEstoqueBaixo(String destinatario, String nomeProduto,
                                            Integer saldo, Integer minimo) {
        String produto = escaparHtml(nomeProduto);
        String conteudo = "<h1>Atenção! Um produto atingiu o estoque mínimo.</h1>"
                + "<p>Olá!</p><p>O produto abaixo atingiu o limite mínimo de estoque configurado na sua loja.</p>"
                + bloco("Informações do produto", List.of(
                linha("Produto", produto), linha("Estoque atual", String.valueOf(saldo)),
                linha("Estoque mínimo", String.valueOf(minimo))))
                + "<p>Recomendamos verificar a disponibilidade do produto e providenciar a reposição "
                + "para evitar que ele fique indisponível para novas vendas.</p>";
        return enviar(destinatario, "Alerta de estoque: produto atingiu o limite mínimo.", conteudo,
                "estoque baixo");
    }

    public boolean enviarNovaVenda(String destinatario, String nomeCliente, List<ItemEmailVenda> itens,
                                   BigDecimal valorTotal, LocalDateTime dataVenda) {
        NumberFormat moeda = NumberFormat.getCurrencyInstance(Locale.forLanguageTag("pt-BR"));
        StringBuilder linhas = new StringBuilder();
        for (ItemEmailVenda item : itens) {
            linhas.append("<tr><td>").append(escaparHtml(item.nomeProduto()))
                    .append("</td><td>").append(item.quantidade()).append(" unidade(s)</td></tr>");
        }
        String conteudo = "<h1>Uma nova venda foi realizada na sua loja!</h1>"
                + "<p>Olá!</p><p>Uma nova venda foi registrada no sistema. Confira os detalhes:</p>"
                + "<section><h2>Informações da venda</h2><p><strong>Cliente:</strong> "
                + escaparHtml(nomeCliente) + "</p><table><thead><tr><th>Produto</th><th>Quantidade</th>"
                + "</tr></thead><tbody>" + linhas + "</tbody></table><p><strong>Valor total:</strong> "
                + moeda.format(valorTotal) + "</p><p><strong>Data da venda:</strong> "
                + dataVenda.format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm", Locale.forLanguageTag("pt-BR")))
                + "</p></section><p>A venda foi registrada com sucesso!</p>"
                + "<p>Acesse o BRUVIFIT para consultar mais informações sobre essa movimentação.</p>";
        return enviar(destinatario, "Nova venda realizada – Confira os detalhes.", conteudo, "nova venda");
    }

    private boolean enviar(String destinatario, String assunto, String corpo, String tipo) {
        if (apiKey.isBlank() || remetente.isBlank()) {
            log.warn("E-mail de {} não enviado: RESEND_API_KEY ou RESEND_FROM não configurado.", tipo);
            return false;
        }
        if (destinatario == null || destinatario.isBlank()) {
            log.warn("E-mail de {} não enviado: usuário responsável sem endereço de e-mail.", tipo);
            return false;
        }
        try {
            String html = "<!doctype html><html><body style='margin:0;background:#f4f6f4;"
                    + "font-family:Arial,sans-serif;color:#173f35'><main style='max-width:600px;margin:24px auto;"
                    + "background:#fff;border:1px solid #dce6e0;border-radius:12px;overflow:hidden'>"
                    + "<header style='background:#173f35;color:#fff;padding:22px 28px;font-size:22px;"
                    + "font-weight:bold;letter-spacing:2px'>BRUVIFIT</header><article style='padding:28px'>"
                    + corpo.replace("<section>", "<section style='background:#f4f8f5;border-radius:8px;"
                    + "padding:16px;margin:20px 0'>").replace("<table>", "<table style='width:100%;"
                    + "border-collapse:collapse;text-align:left'>").replace("<td>", "<td style='padding:8px;"
                    + "border-bottom:1px solid #dce6e0'>").replace("<th>", "<th style='padding:8px;"
                    + "border-bottom:1px solid #b9cec3'>")
                    + "</article><footer style='padding:18px 28px;background:#f4f8f5;color:#53665d'>"
                    + "Equipe BRUVIFIT</footer></main></body></html>";
            CreateEmailOptions mensagem = CreateEmailOptions.builder().from(remetente).to(destinatario)
                    .subject(assunto).html(html).build();
            new Resend(apiKey).emails().send(mensagem);
            return true;
        } catch (ResendException | RuntimeException exception) {
            log.warn("Falha ao enviar e-mail de {} pela Resend: {}", tipo, exception.getMessage());
            return false;
        }
    }

    private String bloco(String titulo, List<String> linhas) {
        return "<section><h2>" + titulo + "</h2>" + String.join("", linhas) + "</section>";
    }

    private String linha(String rotulo, String valor) {
        return "<p><strong>" + rotulo + ":</strong> " + valor + "</p>";
    }

    public record ItemEmailVenda(String nomeProduto, Integer quantidade) { }

    private String escaparHtml(String valor) {
        if (valor == null) return "produto";
        return valor.replace("&", "&amp;").replace("<", "&lt;")
                .replace(">", "&gt;").replace("\"", "&quot;").replace("'", "&#39;");
    }
}
