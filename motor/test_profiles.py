"""Run the scoring engine across all 10 fictional profiles and print results."""

from scoring import evaluate_profile, load_data


def main() -> None:
    carreras, instituciones, perfiles = load_data()
    for p in perfiles:
        res = evaluate_profile(p, carreras, instituciones)
        print("=" * 72)
        print(
            f"{p['id']} | {p['edad']} años | {p['ciudad']} | "
            f"Presupuesto: S/ {p['presupuesto_mensual_soles']} | Pref: {p['preferencia']}"
        )
        print(f"Intereses: {', '.join(p['intereses'])} | Fortalezas: {', '.join(p['fortalezas'])}")
        print(f"Preocupación: {p['preocupacion']}")
        print("-" * 72)
        for idx, item in enumerate(res["top3"], 1):
            insts = ", ".join(f"{i['sigla']} ({i['gestion']})" for i in item["instituciones_locales"][:3])
            if not insts:
                insts = "Sin sede local confirmada"
            afines = ", ".join(a["nombre"] for a in item["carreras_afines"][:2])
            d = item["desglose"]
            print(
                f"  #{idx} [{item['rol_camino']}] {item['nombre']} ({item['tipo']}, {item['duracion_anios']}a) "
                f"-> Score: {item['score_total']}"
            )
            print(
                f"      Desglose: Afin={d['afinidad']} | Acad={d['academica']} | "
                f"Econ={d['economica']} | Geo={d['geografica']} | Prosp={d['prospectiva']}"
            )
            print(f"      Econ: {item['etiqueta_economica']}")
            print(f"      Geo : {item['etiqueta_geografica']} -> [{insts}]")
            print(f"      Afines: {afines}")


if __name__ == "__main__":
    main()
