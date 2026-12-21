import fs from "fs";
import path from "path";
import crypto from "crypto";
import { getPgPool } from "./pg";
import type {
  StoreDatabase,
  Product,
  PublicProduct,
  Order,
  Category,
  Banner,
  Coupon,
  FaqItem,
  InstitutionalPage,
} from "@/types/store";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "store.json");

function createInitialDatabase(): StoreDatabase {
  const now = new Date().toISOString();

  return {
    company: {
      brandName: "E-MOTION",
      legalName: "Leonel Comercio de Bicicletas Eletricas e Acessorios LTDA",
      cnpj: null,
      stateRegistration: null,
      email: null,
      phone: null,
      whatsapp: null,
      address: null,
      businessHours: null,
      shippingPolicySummary:
        "Envio realizado por transportadora parceira diretamente do centro de distribuição do fornecedor autorizado. A disponibilidade de modalidade, prazo e valor depende de validação por CEP, dimensões, peso e restrições aplicáveis a baterias de íon-lítio.",
    },
    categories: [
      {
        id: "cat-urbanas",
        slug: "urbanas",
        name: "Urbanas",
        description:
          "Bicicletas elétricas voltadas para deslocamentos diários na cidade.",
        active: true,
        order: 1,
      },
      {
        id: "cat-dobraveis",
        slug: "dobraveis",
        name: "Dobráveis",
        description:
          "Modelos compactos para transporte combinado e armazenamento reduzido.",
        active: true,
        order: 2,
      },
      {
        id: "cat-passeio",
        slug: "passeio-e-trilha",
        name: "Passeio e trilha",
        description:
          "Estrutura reforçada para diferentes tipos de pavimento e uso recreativo.",
        active: true,
        order: 3,
      },
      {
        id: "cat-acessorios",
        slug: "acessorios",
        name: "Acessórios",
        description:
          "Itens complementares de segurança, transporte e manutenção (catálogo em expansão).",
        active: true,
        order: 4,
      },
    ],
    products: [],
    banners: [
      {
        id: "banner-hero",
        title: "Mobilidade elétrica com clareza e procedimento.",
        subtitle:
          "Bicicletas elétricas selecionadas com especificações verificadas, garantia documentada e envio direto para o Brasil.",
        ctaLabel: "Ver bicicletas",
        ctaHref: "/catalogo",
        imageUrl: "/images/hero-ebike.jpg",
        imageAlt: "Bicicleta elétrica E-MOTION em estúdio escuro",
        active: true,
        position: "HOME_HERO",
      },
    ],
    coupons: [],
    faq: [
      {
        id: "faq-1",
        question: "Como funciona a entrega das bicicletas elétricas?",
        answer:
          "Os pedidos são despachados diretamente pelo fornecedor parceiro através de transportadora homologada. O prazo e o valor são calculados para o seu CEP após a integração da transportadora ou confirmação comercial, considerando dimensões, peso e regras de transporte de baterias de lítio.",
        order: 1,
        active: true,
      },
      {
        id: "faq-2",
        question: "A autonomia e a velocidade máxima são sempre iguais?",
        answer:
          "Não. Os valores exibidos nas páginas de produto seguem as especificações declaradas pelo fabricante e variam conforme peso do condutor, relevo, nível de assistência selecionado, calibração dos pneus, vento e temperatura ambiente.",
        order: 2,
        active: true,
      },
      {
        id: "faq-3",
        question: "Como funciona a garantia?",
        answer:
          "Cada modelo possui condições específicas de garantia definidas pelo fabricante e detalhadas na página do produto e no documento fiscal de venda. Não publicamos prazos genéricos antes da validação técnica do item.",
        order: 3,
        active: true,
      },
      {
        id: "faq-4",
        question: "Quais formas de pagamento serão aceitas?",
        answer:
          "O checkout está estruturado para operação com gateway de pagamento brasileiro, sem armazenamento de dados sensíveis de cartão na loja. As condições finais de Pix, boleto e parcelamento serão ativadas assim que o provedor for homologado.",
        order: 4,
        active: true,
      },
      {
        id: "faq-5",
        question: "Posso tirar dúvidas antes de concluir o pedido?",
        answer:
          "Sim. Utilize o canal de atendimento pelo WhatsApp ou o formulário na página de Contato para confirmar disponibilidade, prazo para o seu CEP e detalhes técnicos antes da compra.",
        order: 5,
        active: true,
      },
    ],
    institutionalPages: [
      {
        slug: "sobre",
        title: "Sobre a E-MOTION",
        metaDescription:
          "Conheça a proposta comercial da E-MOTION e a empresa responsável pela operação.",
        sections: [
          {
            heading: "Quem somos",
            body: "A E-MOTION é uma operação digital de mobilidade elétrica conduzida pela Leonel Comercio de Bicicletas Eletricas e Acessorios LTDA. Nosso objetivo é oferecer bicicletas elétricas com informações técnicas claras, condições comerciais transparentes e processo de compra direto.",
          },
          {
            heading: "Modelo de operação",
            body: "Atuamos em parceria com fornecedor autorizado e transportadora parceira, com envio direto ao endereço do cliente em território nacional, sujeito às restrições logísticas aplicáveis a cada CEP e produto.",
          },
          {
            heading: "Compromisso com dados reais",
            body: "Cada ficha técnica, valor, disponibilidade e prazo exibido na loja depende de validação cadastral. Não utilizamos especificações estimadas sem fonte do fabricante nem informações comerciais fictícias.",
          },
        ],
        pendingValidationNote:
          "Dados cadastrais complementares (CNPJ, inscrição estadual, endereço completo e canais oficiais de atendimento) aguardam inserção final antes da publicação comercial.",
        updatedAt: now,
      },
      {
        slug: "contato",
        title: "Contato",
        metaDescription:
          "Canais de atendimento comercial e suporte da E-MOTION.",
        sections: [
          {
            heading: "Atendimento ao cliente",
            body: "Para dúvidas sobre modelos, disponibilidade, cálculo de frete ou pedidos já realizados, entre em contato pelos canais oficiais configurados abaixo.",
          },
          {
            heading: "Empresa responsável",
            body: "Leonel Comercio de Bicicletas Eletricas e Acessorios LTDA.",
          },
        ],
        pendingValidationNote:
          "E-mail oficial, telefone, número de WhatsApp comercial e horário de atendimento serão exibidos automaticamente após preenchimento no painel administrativo ou variáveis de ambiente.",
        updatedAt: now,
      },
      {
        slug: "politica-de-privacidade",
        title: "Política de Privacidade",
        metaDescription:
          "Diretrizes de proteção de dados pessoais e conformidade com a LGPD.",
        sections: [
          {
            heading: "Coleta e finalidade",
            body: "Coletamos apenas os dados necessários para processamento de pedidos, emissão fiscal, entrega, atendimento ao cliente e prevenção a fraudes, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).",
          },
          {
            heading: "Dados de pagamento",
            body: "A aplicação não armazena números de cartão de crédito, códigos de segurança ou senhas bancárias. As transações financeiras são processadas exclusivamente pelo gateway de pagamento integrado.",
          },
          {
            heading: "Compartilhamento necessário",
            body: "Os dados cadastrais e de entrega são compartilhados estritamente com o fornecedor parceiro, a transportadora responsável e o provedor de pagamento para viabilizar o pedido.",
          },
          {
            heading: "Direitos do titular",
            body: "O cliente pode solicitar acesso, correção ou exclusão de seus dados pessoais pelos canais oficiais de atendimento, observadas as obrigações legais e fiscais de guarda.",
          },
        ],
        pendingValidationNote:
          "Inserir canal específico do encarregado de dados (DPO) e revisão jurídica final antes da abertura pública da loja.",
        updatedAt: now,
      },
      {
        slug: "termos-de-uso",
        title: "Termos de Uso",
        metaDescription:
          "Condições gerais de navegação e compra no site da E-MOTION.",
        sections: [
          {
            heading: "Objeto",
            body: "Estes termos regulam o uso da loja virtual E-MOTION, operada por Leonel Comercio de Bicicletas Eletricas e Acessorios LTDA.",
          },
          {
            heading: "Informações de produtos e preços",
            body: "As especificações técnicas são fornecidas com base na documentação oficial de cada fabricante. A disponibilidade e o preço vigentes são confirmados no servidor no momento da criação do pedido.",
          },
          {
            heading: "Validação de pedidos",
            body: "Pedidos estão sujeitos à confirmação de pagamento, conferência cadastral e disponibilidade real junto ao fornecedor parceiro.",
          },
        ],
        pendingValidationNote:
          "Revisão jurídica final e inclusão de foro competente recomendadas antes da entrada em produção.",
        updatedAt: now,
      },
      {
        slug: "politica-de-entrega",
        title: "Política de Entrega",
        metaDescription:
          "Regras logísticas, envio por transportadora parceira e restrições de baterias de lítio.",
        sections: [
          {
            heading: "Envio direto",
            body: "As bicicletas elétricas são despachadas a partir do centro de distribuição do fornecedor parceiro por meio de transportadora homologada.",
          },
          {
            heading: "Transportadoras previstas",
            body: "A arquitetura está preparada para integração com Loggi e, posteriormente, Sedex. A disponibilidade efetiva de cada modalidade depende de validação de peso, dimensões, CEP de destino e regulamentações aplicáveis ao transporte de baterias de lítio.",
          },
          {
            heading: "Rastreamento",
            body: "Após o despacho, o código de rastreamento será registrado no pedido e disponibilizado na página de Acompanhar Pedido.",
          },
        ],
        pendingValidationNote:
          "Tabela final de regiões atendidas, prazos de expedição e políticas de reentrega dependem do contrato ativo com a transportadora.",
        updatedAt: now,
      },
      {
        slug: "troca-e-devolucao",
        title: "Política de Troca e Devolução",
        metaDescription:
          "Diretrizes de arrependimento, troca e devolução conforme o Código de Defesa do Consumidor.",
        sections: [
          {
            heading: "Direito de arrependimento",
            body: "Em compras realizadas pela internet, o consumidor pode exercer o direito de arrependimento no prazo legal de 7 dias corridos a partir do recebimento, nos termos do artigo 49 do Código de Defesa do Consumidor.",
          },
          {
            heading: "Condições para retorno",
            body: "Para viabilizar a devolução ou troca, o produto deve ser preservado com todos os acessórios, manuais, carregador, bateria e nota fiscal, em condições que permitam inspeção técnica.",
          },
          {
            heading: "Avaria no transporte",
            body: "Recomenda-se inspecionar a embalagem no ato do recebimento e registrar qualquer avaria aparente antes de assinar o comprovante de entrega, acionando imediatamente o atendimento.",
          },
        ],
        pendingValidationNote:
          "Fluxo logístico reverso e endereço de retorno aguardam definição junto ao fornecedor parceiro.",
        updatedAt: now,
      },
      {
        slug: "garantia",
        title: "Garantia",
        metaDescription:
          "Informações sobre cobertura e acionamento de garantia das bicicletas elétricas.",
        sections: [
          {
            heading: "Garantia legal e contratual",
            body: "Todos os produtos comercializados observam a garantia legal prevista no Código de Defesa do Consumidor, além de eventual garantia contratual concedida pelo fabricante.",
          },
          {
            heading: "Itens de cobertura específica",
            body: "Quadro, motor, bateria, controlador, carregador e componentes de desgaste natural podem possuir prazos e regras distintas conforme o fabricante. As condições exatas serão exibidas em cada ficha de produto após validação documental.",
          },
          {
            heading: "Acionamento",
            body: "Para solicitar análise de garantia, tenha em mãos o número do pedido, nota fiscal e registro fotográfico ou em vídeo da ocorrência.",
          },
        ],
        pendingValidationNote:
          "Os termos específicos de garantia da linha Condor devem ser anexados assim que recebidos do fornecedor autorizado.",
        updatedAt: now,
      },
    ],
    orders: [],
    auditLogs: [],
  };
}

function ensureDbFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
  }
}

export async function readDb(): Promise<StoreDatabase> {
  const pool = getPgPool();
  if (pool) {
    const res = await pool.query<{ data: StoreDatabase }>(
      `SELECT data FROM emotion_store WHERE id = 'main' LIMIT 1`
    );
    if (res.rows[0]?.data) {
      return res.rows[0].data;
    }
    const initial = createInitialDatabase();
    await pool.query(
      `INSERT INTO emotion_store (id, data, updated_at) VALUES ('main', $1::jsonb, NOW()) ON CONFLICT (id) DO NOTHING`,
      [JSON.stringify(initial)]
    );
    return initial;
  }

  ensureDbFile();
  const raw = fs.readFileSync(DB_FILE, "utf8");
  return JSON.parse(raw) as StoreDatabase;
}

export async function writeDb(db: StoreDatabase): Promise<void> {
  const pool = getPgPool();
  if (pool) {
    await pool.query(
      `INSERT INTO emotion_store (id, data, updated_at) VALUES ('main', $1::jsonb, NOW()) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
      [JSON.stringify(db)]
    );
    return;
  }

  ensureDbFile();
  const tmpFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpFile, DB_FILE);
}

export function appendAuditLog(
  db: StoreDatabase,
  entry: {
    actor: string;
    action: string;
    entity: string;
    entityId?: string;
    metadata?: Record<string, unknown>;
  }
): void {
  db.auditLogs.unshift({
    id: crypto.randomUUID(),
    at: new Date().toISOString(),
    ...entry,
  });
  if (db.auditLogs.length > 500) {
    db.auditLogs = db.auditLogs.slice(0, 500);
  }
}

export function toPublicProduct(product: Product): PublicProduct {
  const {
    costCents: _cost,
    costSource: _costSource,
    supplierDiscountPercent: _discount,
    supplierReferencePriceCents: _refPrice,
    supplierSourceUrl: _sourceUrl,
    supplierFulfillment: _fulfillment,
    reviewStatus: _reviewStatus,
    reviewNotes: _reviewNotes,
    ...publicFields
  } = product;
  const priceNeedsReview =
    typeof product.priceCents === "number" &&
    typeof product.supplierReferencePriceCents === "number" &&
    product.priceCents < product.supplierReferencePriceCents / 2;

  if (!priceNeedsReview) return publicFields;

  return {
    ...publicFields,
    priceCents: null,
    promoPriceCents: null,
    availability: "PENDING_VALIDATION",
  };
}

export async function getPublishedProducts(): Promise<PublicProduct[]> {
  const db = await readDb();
  return db.products.filter((p) => p.published).map(toPublicProduct);
}

export async function getFeaturedProducts(): Promise<PublicProduct[]> {
  const db = await readDb();
  return db.products
    .filter((p) => p.published && p.featured)
    .map(toPublicProduct);
}

export async function getProductBySlug(
  slug: string
): Promise<PublicProduct | undefined> {
  const db = await readDb();
  const found = db.products.find((p) => p.slug === slug && p.published);
  return found ? toPublicProduct(found) : undefined;
}

export async function getCategories(): Promise<Category[]> {
  const db = await readDb();
  return db.categories
    .filter((c) => c.active)
    .sort((a, b) => a.order - b.order);
}

export async function getHeroBanner(): Promise<Banner | undefined> {
  const db = await readDb();
  return db.banners.find((b) => b.active && b.position === "HOME_HERO");
}

export async function getActiveFaq(): Promise<FaqItem[]> {
  const db = await readDb();
  return db.faq.filter((f) => f.active).sort((a, b) => a.order - b.order);
}

export async function getInstitutionalPage(
  slug: string
): Promise<InstitutionalPage | undefined> {
  const db = await readDb();
  return db.institutionalPages.find((p) => p.slug === slug);
}

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `EM-${year}-${rand}`;
}

export async function findOrderByNumber(
  orderNumber: string
): Promise<Order | undefined> {
  const normalized = orderNumber.trim().toUpperCase();
  const db = await readDb();
  return db.orders.find((o) => o.orderNumber === normalized);
}

export async function findCouponByCode(
  code: string
): Promise<Coupon | undefined> {
  const normalized = code.trim().toUpperCase();
  const db = await readDb();
  return db.coupons.find(
    (c) => c.code.toUpperCase() === normalized && c.active
  );
}
