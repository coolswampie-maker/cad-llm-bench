# Как вынести бенчмарк в отдельный публичный репозиторий + получить DOI

Папка `benchmarks/` самодостаточна в режиме B (нужен только `cadquery`). Ниже —
как сделать из неё отдельный публичный GitHub-репозиторий (`cad-llm-bench`) с
сохранением истории только этой папки, и как получить DOI через Zenodo (как
требует Springer LNCS).

> Команды для тебя — у меня нет доступа создавать GitHub-репозитории.

## 1. Создать пустой репозиторий на GitHub
github.com → New repository → имя `cad-llm-bench`, **публичный**, БЕЗ README/лицензии
(чтобы не было конфликта при первом пуше). Скопируй его URL.

## 2. Вынести историю только папки benchmarks/ в отдельную ветку
Из корня этого репозитория, на ветке `bench/cad-llm`:
```bash
git checkout bench/cad-llm
git subtree split --prefix=benchmarks -b bench-public
```
`bench-public` теперь содержит ТОЛЬКО содержимое `benchmarks/` (как корень),
с её историей. `results/` туда не попадёт (он в .gitignore).

## 3. Запушить как main нового репозитория
```bash
git push https://github.com/<ТВОЙ_ЮЗЕР>/cad-llm-bench.git bench-public:main
```
Готово — публичный репозиторий с харнессом, задачами, golden-эталонами,
измерителем, спекой (`SPEC.md`) и каркасом статьи (`paper/DRAFT.md`).

После этого в `CITATION.cff` поправь `repository-code` на реальный URL.

## 4. DOI через Zenodo (1 день, бесплатно)
1. zenodo.org → войти через GitHub.
2. Zenodo → Settings → **GitHub** → найди `cad-llm-bench` → переключи тумблер **On**.
3. На GitHub: репозиторий → **Releases** → Draft a new release → тег `v0.1.0` →
   Publish.
4. Zenodo автоматически заберёт релиз и выдаст **DOI** (и бейдж).
5. Вставь DOI в `README.md`, `CITATION.cff` и в статью (раздел про
   воспроизводимость + Data Availability).

## 5. Самопроверка перед публикацией
```bash
pip install -r requirements.txt
python references/build_references.py   # все эталоны должны пройти свои checks
python runner.py --smoke                # харнесс отрабатывает end-to-end
```

## Примечание про режим A (product)
В публичном репо работает режим B (`--mode standard`, по умолчанию). Режим A
(`--mode product`) импортирует приватный backend НейроИнженера и в публичном
репозитории не запускается — это ожидаемо, для статьи он не нужен (дельта A−B
считается внутри, на полном репозитории продукта).
