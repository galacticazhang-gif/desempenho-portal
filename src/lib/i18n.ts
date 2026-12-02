import type { AppRole, Status, TargetRole } from "@/lib/domain";

export const LOCALES = ["pt", "zh"] as const;
export type Locale = (typeof LOCALES)[number];

export type Dictionary = {
  appName: string;
  tagline: string;
  nav: {
    skip: string;
    primary: string;
    home: string;
    policies: string;
    performance: string;
    menu: string;
    close: string;
  };
  header: { place: string };
  language: { group: string; pt: string; zh: string };
  footer: { timezone: string; samples: string };
  auth: {
    loginKicker: string;
    loginTitle: string;
    loginIntro: string;
    email: string;
    password: string;
    submit: string;
    invalid: string;
    logout: string;
    demoTitle: string;
    demoNote: string;
    signedInAs: string;
  };
  roles: Record<TargetRole, string>;
  appRoles: Record<AppRole, string>;
  status: Record<Status, string>;
  kind: {
    policy: string;
    performance: string;
    policyFull: string;
    performanceFull: string;
    policyBlurb: string;
    performanceBlurb: string;
  };
  home: {
    title: string;
    intro: string;
    viewAll: string;
    recentPolicies: string;
    recentPerformance: string;
    emptyRecent: string;
    draftsTitle: string;
    draftsBody: string;
    importTitle: string;
    importBody: string;
  };
  list: {
    search: string;
    searchPlaceholder: string;
    role: string;
    allRoles: string;
    status: string;
    allStatuses: string;
    apply: string;
    clear: string;
    empty: string;
    emptyFiltered: string;
    sample: string;
    importHint: string;
  };
  detail: {
    version: string;
    author: string;
    effective: string;
    period: string;
    updated: string;
    publishedAt: string;
    sample: string;
    fallback: string;
    source: string;
    publish: string;
    unpublish: string;
    archive: string;
    restore: string;
    confirmArchive: string;
    cancel: string;
    unknownAuthor: string;
    noticePublished: string;
    noticeUnpublished: string;
    noticeArchived: string;
    noticeRestored: string;
  };
  comments: {
    title: string;
    closed: string;
    writeTitle: string;
    name: string;
    anonymous: string;
    placeholder: string;
    submit: string;
    reply: string;
    replyPlaceholder: string;
    replySubmit: string;
    cancel: string;
    hide: string;
    unhide: string;
    delete: string;
    confirmDelete: string;
    hidden: string;
    empty: string;
    error: string;
    noticePosted: string;
    noticeHidden: string;
    noticeDeleted: string;
  };
  errors: {
    notFoundTitle: string;
    notFoundBody: string;
    home: string;
    pageTitle: string;
    retry: string;
  };
  loading: string;
  meta: {
    home: string;
    policies: string;
    performance: string;
    login: string;
  };
};

export const dictionaries: Record<Locale, Dictionary> = {
  pt: {
    appName: "Desempenho",
    tagline: "Políticas e resultados",
    nav: {
      skip: "Saltar para o conteúdo",
      primary: "Principal",
      home: "Início",
      policies: "Políticas",
      performance: "Resultados",
      menu: "Abrir menu",
      close: "Fechar",
    },
    header: { place: "Portal interno · Luanda" },
    language: { group: "Idioma", pt: "Português", zh: "中文" },
    footer: {
      timezone: "As datas e horas são apresentadas no fuso de Luanda (WAT, UTC+1).",
      samples:
        "Itens marcados como Exemplo são demonstração. Não são legislação laboral nem política oficial.",
    },
    auth: {
      loginKicker: "Acesso interno",
      loginTitle: "Iniciar sessão",
      loginIntro:
        "Consulte políticas de desempenho e resultados publicados para Supervisor, Líder sénior, Líder e Líder em exercício.",
      email: "Correio eletrónico",
      password: "Palavra-passe",
      submit: "Entrar",
      invalid: "Correio ou palavra-passe incorretos.",
      logout: "Terminar sessão",
      demoTitle: "Contas de demonstração",
      demoNote:
        "Dados de exemplo para experimentar o portal. Substitua estas palavras-passe antes de qualquer utilização real.",
      signedInAs: "Sessão iniciada",
    },
    roles: {
      supervisor: "Supervisor",
      senior_leader: "Líder sénior",
      leader: "Líder",
      acting_leader: "Líder em exercício",
    },
    appRoles: {
      admin: "Administrador",
      editor: "Editor",
      viewer: "Leitor",
    },
    status: {
      draft: "Rascunho",
      published: "Publicado",
      archived: "Arquivado",
    },
    kind: {
      policy: "Políticas",
      performance: "Resultados",
      policyFull: "Publicação de políticas",
      performanceFull: "Publicação de resultados",
      policyBlurb:
        "Normas internas de desempenho para as funções de liderança local: objetivos, coaching, ciclos de revisão e cobertura.",
      performanceBlurb:
        "Atualizações de resultados e atividade para as mesmas funções, com período e comentários.",
    },
    home: {
      title: "Políticas e resultados",
      intro:
        "Políticas de desempenho e resultados publicados para Supervisor, Líder sénior, Líder e Líder em exercício. Filtre por função, leia o texto e deixe um comentário.",
      viewAll: "Ver tudo",
      recentPolicies: "Políticas recentes",
      recentPerformance: "Resultados recentes",
      emptyRecent: "Ainda não há itens publicados.",
      draftsTitle: "Rascunhos por rever",
      draftsBody:
        "{policies} políticas e {performance} resultados estão em rascunho. Os leitores só veem o que estiver publicado.",
      importTitle: "O texto vem da importação",
      importBody:
        "Edite os ficheiros em content/policies e content/performance e execute npm run import. A importação atualiza o mesmo identificador e substitui título, corpo, funções, datas e estado. Os comentários mantêm-se.",
    },
    list: {
      search: "Pesquisar",
      searchPlaceholder: "Título ou texto",
      role: "Função",
      allRoles: "Todas as funções",
      status: "Estado",
      allStatuses: "Todos os estados",
      apply: "Filtrar",
      clear: "Limpar filtros",
      empty: "Ainda não há itens neste módulo.",
      emptyFiltered: "Nenhum item corresponde a estes filtros.",
      sample: "Exemplo",
      importHint: "Novos textos entram por npm run import.",
    },
    detail: {
      version: "Versão {n}",
      author: "Autor",
      effective: "Em vigor",
      period: "Período",
      updated: "Atualizado",
      publishedAt: "Publicado",
      sample:
        "Exemplo. Conteúdo de demonstração — não é legislação laboral nem uma política oficial.",
      fallback: "Este texto só está disponível em português.",
      source:
        "Título, corpo, funções, datas e estado vêm dos ficheiros de importação. A próxima importação substitui estes campos. A moderação de comentários fica no portal.",
      publish: "Publicar",
      unpublish: "Retirar publicação",
      archive: "Arquivar",
      restore: "Restaurar para rascunho",
      confirmArchive:
        "Arquivar retira o item da lista dos leitores. Pode restaurá-lo depois. A próxima importação pode repor o estado gravado no ficheiro.",
      cancel: "Cancelar",
      unknownAuthor: "Sem autor indicado",
      noticePublished: "Item publicado. Os leitores já o podem ver e comentar.",
      noticeUnpublished: "Publicação retirada. O item voltou a rascunho.",
      noticeArchived: "Item arquivado.",
      noticeRestored: "Item restaurado para rascunho.",
    },
    comments: {
      title: "Comentários",
      closed: "Novos comentários ficam disponíveis quando o item está publicado.",
      writeTitle: "Comentar",
      name: "Nome (opcional)",
      anonymous: "Visitante",
      placeholder: "Escreva um comentário",
      submit: "Publicar comentário",
      reply: "Responder",
      replyPlaceholder: "Escreva uma resposta",
      replySubmit: "Publicar resposta",
      cancel: "Cancelar",
      hide: "Ocultar",
      unhide: "Mostrar",
      delete: "Eliminar",
      confirmDelete: "Eliminar este comentário e as respostas?",
      hidden: "Oculto para leitores",
      empty: "Ainda não há comentários.",
      error: "Escreva um comentário com até 4000 caracteres.",
      noticePosted: "Comentário publicado.",
      noticeHidden: "Visibilidade do comentário atualizada.",
      noticeDeleted: "Comentário eliminado.",
    },
    errors: {
      notFoundTitle: "Não encontrámos este item",
      notFoundBody:
        "O endereço não existe, ou o item ainda não está publicado para o seu perfil.",
      home: "Voltar ao início",
      pageTitle: "Não foi possível carregar esta página",
      retry: "Tentar novamente",
    },
    loading: "A carregar…",
    meta: {
      home: "Início",
      policies: "Publicação de políticas",
      performance: "Publicação de resultados",
      login: "Iniciar sessão",
    },
  },
  zh: {
    appName: "绩效门户",
    tagline: "政策与业绩",
    nav: {
      skip: "跳到主要内容",
      primary: "主导航",
      home: "首页",
      policies: "政策",
      performance: "业绩",
      menu: "打开菜单",
      close: "关闭",
    },
    header: { place: "内部门户 · 罗安达" },
    language: { group: "语言", pt: "Português", zh: "中文" },
    footer: {
      timezone: "日期和时间以罗安达时间显示（WAT，UTC+1）。",
      samples: "标为“示例”的条目仅供演示，不是劳动法规，也不是正式制度。",
    },
    auth: {
      loginKicker: "内部访问",
      loginTitle: "登录",
      loginIntro:
        "查阅面向主管、高级领导、领导和代理领导发布的绩效政策与业绩。",
      email: "电子邮箱",
      password: "密码",
      submit: "进入",
      invalid: "邮箱或密码不正确。",
      logout: "退出登录",
      demoTitle: "演示账号",
      demoNote: "这些账号只用于试用门户。正式使用前请更换密码。",
      signedInAs: "当前登录",
    },
    roles: {
      supervisor: "主管",
      senior_leader: "高级领导",
      leader: "领导",
      acting_leader: "代理领导",
    },
    appRoles: {
      admin: "管理员",
      editor: "编辑",
      viewer: "查看者",
    },
    status: {
      draft: "草稿",
      published: "已发布",
      archived: "已归档",
    },
    kind: {
      policy: "政策",
      performance: "业绩",
      policyFull: "政策发布",
      performanceFull: "业绩发布",
      policyBlurb: "面向本地领导岗位的内部绩效规范：目标、辅导、考核周期和代理覆盖。",
      performanceBlurb: "面向同一批岗位的业绩与活动更新，包含期间，并可以评论。",
    },
    home: {
      title: "政策与业绩",
      intro:
        "面向主管、高级领导、领导和代理领导的已发布绩效政策与业绩。可按岗位筛选、阅读并留言。",
      viewAll: "查看全部",
      recentPolicies: "最近政策",
      recentPerformance: "最近业绩",
      emptyRecent: "还没有已发布的条目。",
      draftsTitle: "待处理草稿",
      draftsBody:
        "有 {policies} 项政策草稿和 {performance} 条业绩草稿。查看者只能看到已发布内容。",
      importTitle: "正文来自导入",
      importBody:
        "编辑 content/policies 和 content/performance 中的文件，然后运行 npm run import。同一标识会更新，并覆盖标题、正文、岗位、日期和状态。评论会保留。",
    },
    list: {
      search: "搜索",
      searchPlaceholder: "标题或正文",
      role: "岗位",
      allRoles: "全部岗位",
      status: "状态",
      allStatuses: "全部状态",
      apply: "筛选",
      clear: "清除筛选",
      empty: "这个模块还没有条目。",
      emptyFiltered: "没有符合这些条件的条目。",
      sample: "示例",
      importHint: "新内容通过 npm run import 导入。",
    },
    detail: {
      version: "版本 {n}",
      author: "作者",
      effective: "生效日期",
      period: "期间",
      updated: "更新于",
      publishedAt: "发布于",
      sample: "示例。演示内容，不是劳动法规，也不是正式制度。",
      fallback: "此正文目前只有葡萄牙语版本。",
      source:
        "标题、正文、适用岗位、日期和状态来自导入文件。再次导入会覆盖这些字段。评论审核仍在门户内进行。",
      publish: "发布",
      unpublish: "撤回发布",
      archive: "归档",
      restore: "恢复为草稿",
      confirmArchive:
        "归档后，查看者将看不到该条目。之后可以恢复。下次导入可能会改回文件中的状态。",
      cancel: "取消",
      unknownAuthor: "未注明作者",
      noticePublished: "已发布。查看者现在可以阅读并评论。",
      noticeUnpublished: "已撤回发布，条目回到草稿。",
      noticeArchived: "已归档。",
      noticeRestored: "已恢复为草稿。",
    },
    comments: {
      title: "评论",
      closed: "条目发布之后才能添加新评论。",
      writeTitle: "发表评论",
      name: "姓名（可选）",
      anonymous: "访客",
      placeholder: "写下评论",
      submit: "发表评论",
      reply: "回复",
      replyPlaceholder: "写下回复",
      replySubmit: "发表回复",
      cancel: "取消",
      hide: "隐藏",
      unhide: "显示",
      delete: "删除",
      confirmDelete: "删除这条评论及其回复？",
      hidden: "已对查看者隐藏",
      empty: "还没有评论。",
      error: "请填写评论，最多 4000 个字符。",
      noticePosted: "评论已发表。",
      noticeHidden: "评论的可见性已更新。",
      noticeDeleted: "评论已删除。",
    },
    errors: {
      notFoundTitle: "找不到这个条目",
      notFoundBody: "地址不存在，或者该条目尚未对您的角色发布。",
      home: "返回首页",
      pageTitle: "无法加载此页面",
      retry: "重试",
    },
    loading: "正在加载…",
    meta: {
      home: "首页",
      policies: "政策发布",
      performance: "业绩发布",
      login: "登录",
    },
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export function pickText(
  locale: Locale,
  pt: string,
  zh: string,
): { text: string; fallback: boolean } {
  const primary = locale === "zh" ? zh.trim() : pt.trim();
  if (primary) return { text: primary, fallback: false };
  const secondary = locale === "zh" ? pt.trim() : zh.trim();
  return { text: secondary, fallback: Boolean(secondary) };
}
