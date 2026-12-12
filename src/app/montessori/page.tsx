import MontessoriClient from "@/features/montessori/MontessoriClient"
import { createPageMetadata } from "@/lib/metadata"
import JsonLd from "@/components/JsonLd"
import {
  breadcrumbJsonLd,
  webPageJsonLd,
  definedTermJsonLd,
  faqPageJsonLd,
} from "@/lib/structured-data"
import { getDefinition } from "@/lib/definitions"

const title = "몬테소리 교육이란? 뜻과 집에서 시작하는 방법"
const description =
  "몬테소리 교육의 뜻과 준비된 환경, 활동을 고르는 아이와 관찰하는 어른의 역할을 알아보고 집에서 할 수 있는 첫 활동을 찾아보세요."

export const metadata = createPageMetadata({ title, description, path: "/montessori/" })

const def = getDefinition("montessori")

export default function MontessoriPage() {
  return (
    <>
      <JsonLd
        data={[
          webPageJsonLd({ name: title, description, path: "/montessori/" }),
          breadcrumbJsonLd([
            { name: "홈", path: "/" },
            { name: "몬테소리 교육이란?", path: "/montessori/" },
          ]),
          ...(def
            ? [definedTermJsonLd(def), faqPageJsonLd(def.faq, "/montessori/")]
            : []),
        ]}
      />
      <MontessoriClient />
    </>
  )
}
