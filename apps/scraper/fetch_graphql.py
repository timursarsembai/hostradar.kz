import requests
import json

url = "https://console.ps.kz/cart/graphql?opname=GetGroupTariffs"
payload = {
    "operationName": "GetGroupTariffs",
    "variables": {"groupKey": "vps"},
    "query": "query GetGroupTariffs($groupKey: String!) {\n  cart {\n    tariffs {\n      getGroupTariffs(groupKey: $groupKey) {\n        name {\n          defaultMessage\n          id\n          __typename\n        }\n        description {\n          defaultMessage\n          id\n          __typename\n        }\n        bestChoiceTariffKey\n        defaultTariffKey\n        type\n        children {\n          name {\n            defaultMessage\n            id\n            __typename\n          }\n          description {\n            defaultMessage\n            id\n            __typename\n          }\n          bestChoiceTariffKey\n          defaultTariffKey\n          type\n          tariffs {\n            ...TariffFragment\n            __typename\n          }\n          __typename\n        }\n        tariffs {\n          ...TariffFragment\n          __typename\n        }\n        __typename\n      }\n      __typename\n    }\n    __typename\n  }\n}\n\nfragment TariffFragment on TariffType {\n  _id\n  description {\n    defaultMessage\n    id\n    __typename\n  }\n  groupId\n  isDeprecated\n  name {\n    defaultMessage\n    id\n    __typename\n  }\n  orderNum\n  priceInfo {\n    ...PriceInfoFragment\n    __typename\n  }\n  productId\n  tariffKey\n  tariffPrices {\n    ...TariffPricesFragment\n    __typename\n  }\n  version\n  writeOffMethod\n  __typename\n}\n\nfragment PriceInfoFragment on TariffPriceInfoType {\n  iconType\n  label {\n    defaultMessage\n    id\n    __typename\n  }\n  name {\n    defaultMessage\n    id\n    __typename\n  }\n  order\n  value {\n    defaultMessage\n    id\n    __typename\n  }\n  type\n  tooltip {\n    defaultMessage\n    id\n    __typename\n  }\n  __typename\n}\n\nfragment TariffPricesFragment on TariffPricesType {\n  configOptionId\n  configOptionSubId\n  defaultQuantity\n  maxQuantity\n  minQuantity\n  name {\n    defaultMessage\n    id\n    __typename\n  }\n  period\n  price\n  priceGroup {\n    defaultMessage\n    id\n    __typename\n  }\n  priceId\n  priceOrder\n  relatedPrice {\n    _id\n    name {\n      defaultMessage\n      id\n      __typename\n    }\n    period\n    price\n    whmcsId\n    __typename\n  }\n  type\n  isHidden\n  __typename\n}"
}

headers = {
    "content-type": "application/json",
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0"
}

resp = requests.post(url, json=payload, headers=headers)
with open("fixtures/ps_kz_vps.json", "w", encoding="utf-8") as f:
    json.dump(resp.json(), f, indent=2, ensure_ascii=False)
