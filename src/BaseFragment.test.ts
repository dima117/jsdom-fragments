import { BaseFragment } from './BaseFragment';

/**
 * Создаёт DOM-элемент из строки с разметкой и возвращает его.
 */
const htmlToElement = (html: string): Element => {
    const template = document.createElement('template');
    template.innerHTML = html;
    const element = template.content.firstElementChild;

    if (!element) {
        throw new Error(`разметка не содержит элемента: ${html}`);
    }

    return element;
};

/** Простой фрагмент-наследник для проверки создания фрагментов заданного типа. */
class ButtonFragment extends BaseFragment {}

beforeEach(() => {
    document.body.innerHTML = '';
});

describe('API фрагментов страниц', () => {
    describe('Создание фрагмента', () => {
        test('при создании фрагмента переданный корневой элемент сохраняется и доступен через свойство `container`', () => {
            const container = htmlToElement('<div></div>');

            const fragment = new BaseFragment(container);

            expect(fragment.container).toBe(container);
        });
    });

    describe('text', () => {
        test('возвращает текст из корневого элемента (контейнера) текущего фрагмента', () => {
            const container = htmlToElement('<div>Привет</div>');
            const fragment = new BaseFragment(container);

            expect(fragment.text).toBe('Привет');
        });

        test('нормализует возвращаемый текст — обрезает пустые символы по краям и заменяет неразрывные пробелы на обычные', () => {
            const container = htmlToElement('<div> основан в&nbsp;1982 </div>');
            const fragment = new BaseFragment(container);

            expect(fragment.text).toBe('основан в 1982');
        });

        test('свойство автоматически доступно во всех классах, унаследованных от `BaseFragment`', () => {
            const container = htmlToElement('<div>Привет</div>');
            const fragment = new ButtonFragment(container);

            expect(fragment.text).toBe('Привет');
        });
    });

    describe('click', () => {
        test('выполняет клик по корневому элементу (контейнеру) текущего фрагмента', async () => {
            const container = htmlToElement('<button>Кнопка</button>');
            document.body.appendChild(container);
            const fragment = new BaseFragment(container);
            let clicked = false;
            container.addEventListener('click', () => {
                clicked = true;
            });

            await fragment.click();

            expect(clicked).toBe(true);
        });

        test('возвращает `Promise`, который решается после выполнения клика', async () => {
            const container = htmlToElement('<button>Кнопка</button>');
            document.body.appendChild(container);
            const fragment = new BaseFragment(container);
            let clicked = false;
            container.addEventListener('click', () => {
                clicked = true;
            });

            const promise = fragment.click();

            expect(promise).toBeInstanceOf(Promise);
            await promise;
            // к моменту разрешения промиса клик уже выполнен
            expect(clicked).toBe(true);
        });

        test('метод автоматически доступен во всех классах, унаследованных от `BaseFragment`', async () => {
            const container = htmlToElement('<button>Кнопка</button>');
            document.body.appendChild(container);
            const fragment = new ButtonFragment(container);
            let clicked = false;
            container.addEventListener('click', () => {
                clicked = true;
            });

            await fragment.click();

            expect(clicked).toBe(true);
        });
    });

    describe('getElement', () => {
        // публичный геттер реализован через protected getElement
        class ListFragment extends BaseFragment {
            get item(): Element {
                return this.getElement('.item');
            }
        }

        test('если внутри контейнера фрагмента найден элемент, соответствующий селектору, возвращает этот элемент', () => {
            const container = htmlToElement('<div><span class="item">найдено</span></div>');
            const fragment = new ListFragment(container);

            expect(fragment.item.textContent).toBe('найдено');
        });

        test('если внутри контейнера фрагмента нет элемента, соответствующего селектору, генерирует ошибку', () => {
            const container = htmlToElement('<div></div>');
            const fragment = new ListFragment(container);

            expect(() => fragment.item).toThrow('element not found: .item');
        });

        test('ищет элемент только внутри контейнера текущего фрагмента', () => {
            const container = htmlToElement('<div></div>');
            document.body.appendChild(container);
            document.body.appendChild(htmlToElement('<span class="item">снаружи</span>'));
            const fragment = new ListFragment(container);

            expect(() => fragment.item).toThrow('element not found: .item');
        });
    });

    describe('getTypedElement', () => {
        // публичный геттер реализован через protected getTypedElement
        class FormFragment extends BaseFragment {
            get field(): HTMLInputElement {
                return this.getTypedElement(HTMLInputElement, '.field');
            }
        }

        test('если найден элемент, соответствующий селектору, и он относится к заданному типу, возвращает этот элемент, приведённый к заданному типу', () => {
            const container = htmlToElement('<div><input class="field" value="hello" /></div>');
            const fragment = new FormFragment(container);

            // тип элемента сужен до HTMLInputElement, поэтому доступно поле value
            expect(fragment.field.value).toBe('hello');
        });

        test('если внутри контейнера фрагмента нет элемента, соответствующего селектору, генерирует ошибку', () => {
            const container = htmlToElement('<div></div>');
            const fragment = new FormFragment(container);

            expect(() => fragment.field).toThrow('element not found: .field');
        });

        test('если найденный элемент не относится к заданному типу, генерирует ошибку', () => {
            const container = htmlToElement('<div><div class="field">не input</div></div>');
            const fragment = new FormFragment(container);

            expect(() => fragment.field).toThrow(
                'element is HTMLDivElement but HTMLInputElement expected'
            );
        });
    });

    describe('findElement', () => {
        // публичный геттер реализован через protected findElement
        class ListFragment extends BaseFragment {
            get item(): Element | undefined {
                return this.findElement('.item');
            }
        }

        test('если внутри контейнера фрагмента найден элемент, соответствующий селектору, возвращает этот элемент', () => {
            const container = htmlToElement('<div><span class="item">найдено</span></div>');
            const fragment = new ListFragment(container);

            expect(fragment.item?.textContent).toBe('найдено');
        });

        test('если внутри контейнера фрагмента нет элемента, соответствующего селектору, возвращает `undefined`', () => {
            const container = htmlToElement('<div></div>');
            const fragment = new ListFragment(container);

            expect(fragment.item).toBeUndefined();
        });
    });

    describe('findTypedElement', () => {
        // публичный геттер реализован через protected findTypedElement
        class FormFragment extends BaseFragment {
            get field(): HTMLInputElement | undefined {
                return this.findTypedElement(HTMLInputElement, '.field');
            }
        }

        test('если найден элемент, соответствующий селектору, и он относится к заданному типу, возвращает этот элемент, приведённый к заданному типу', () => {
            const container = htmlToElement('<div><input class="field" value="hello" /></div>');
            const fragment = new FormFragment(container);

            // тип элемента сужен до HTMLInputElement, поэтому доступно поле value
            expect(fragment.field?.value).toBe('hello');
        });

        test('если внутри контейнера фрагмента нет элемента, соответствующего селектору, возвращает `undefined`', () => {
            const container = htmlToElement('<div></div>');
            const fragment = new FormFragment(container);

            expect(fragment.field).toBeUndefined();
        });

        test('если найденный элемент не относится к заданному типу, генерирует ошибку', () => {
            const container = htmlToElement('<div><div class="field">не input</div></div>');
            const fragment = new FormFragment(container);

            expect(() => fragment.field).toThrow(
                'element is HTMLDivElement but HTMLInputElement expected'
            );
        });
    });

    describe('has', () => {
        // публичный геттер реализован через protected has
        class ListFragment extends BaseFragment {
            get hasItem(): boolean {
                return this.has('.item');
            }
        }

        test('если внутри контейнера фрагмента существует элемент, соответствующий селектору, возвращает `true`', () => {
            const container = htmlToElement('<div><span class="item">есть</span></div>');
            const fragment = new ListFragment(container);

            expect(fragment.hasItem).toBe(true);
        });

        test('если внутри контейнера фрагмента нет элемента, соответствующего селектору, возвращает `false`', () => {
            const container = htmlToElement('<div></div>');
            const fragment = new ListFragment(container);

            expect(fragment.hasItem).toBe(false);
        });
    });

    describe('get', () => {
        // публичный геттер реализован через protected get
        class FormFragment extends BaseFragment {
            get submit(): ButtonFragment {
                return this.get(ButtonFragment, '.submit');
            }
        }

        test('если внутри контейнера фрагмента найден элемент, соответствующий селектору, возвращает фрагмент заданного типа, корневым элементом которого является найденный элемент', () => {
            const container = htmlToElement('<div><button class="submit">Сохранить</button></div>');
            const fragment = new FormFragment(container);

            expect(fragment.submit).toBeInstanceOf(ButtonFragment);
            expect(fragment.submit.text).toBe('Сохранить');
        });

        test('если внутри контейнера фрагмента нет элемента, соответствующего селектору, генерирует ошибку', () => {
            const container = htmlToElement('<div></div>');
            const fragment = new FormFragment(container);

            expect(() => fragment.submit).toThrow('element not found: .submit');
        });
    });

    describe('find', () => {
        // публичный геттер реализован через protected find
        class FormFragment extends BaseFragment {
            get submit(): ButtonFragment | undefined {
                return this.find(ButtonFragment, '.submit');
            }
        }

        test('если внутри контейнера фрагмента найден элемент, соответствующий селектору, возвращает фрагмент заданного типа, корневым элементом которого является найденный элемент', () => {
            const container = htmlToElement('<div><button class="submit">Сохранить</button></div>');
            const fragment = new FormFragment(container);

            expect(fragment.submit).toBeInstanceOf(ButtonFragment);
            expect(fragment.submit?.text).toBe('Сохранить');
        });

        test('если внутри контейнера фрагмента нет элемента, соответствующего селектору, возвращает `undefined`', () => {
            const container = htmlToElement('<div></div>');
            const fragment = new FormFragment(container);

            expect(fragment.submit).toBeUndefined();
        });
    });

    describe('getAll', () => {
        // публичный геттер реализован через protected getAll
        class ToolbarFragment extends BaseFragment {
            get buttons(): ButtonFragment[] {
                return this.getAll(ButtonFragment, '.btn');
            }
        }

        test('возвращает массив фрагментов заданного типа для всех элементов внутри контейнера, соответствующих селектору', () => {
            const container = htmlToElement(`
                <div>
                    <button class="btn">1</button>
                    <button class="btn">2</button>
                    <button class="btn">3</button>
                </div>
            `);
            const fragment = new ToolbarFragment(container);

            const result = fragment.buttons;

            expect(result.every((item) => item instanceof ButtonFragment)).toBe(true);
            expect(result).toHaveLength(3);
        });

        test('каждый фрагмент в массиве создаётся на основе соответствующего найденного элемента как корневого', () => {
            const container = htmlToElement(`
                <div>
                    <button class="btn">Первый</button>
                    <button class="btn">Второй</button>
                    <button class="btn">Третий</button>
                </div>
            `);
            const fragment = new ToolbarFragment(container);

            const result = fragment.buttons;

            expect(result.map((item) => item.text)).toEqual(['Первый', 'Второй', 'Третий']);
        });

        test('если внутри контейнера фрагмента нет элементов, соответствующих селектору, возвращает пустой массив', () => {
            const container = htmlToElement('<div></div>');
            const fragment = new ToolbarFragment(container);

            expect(fragment.buttons).toEqual([]);
        });
    });

    describe('textFromSelector', () => {
        // публичный геттер реализован через protected textFromSelector
        class CardFragment extends BaseFragment {
            get title(): string {
                return this.textFromSelector('.title');
            }
        }

        test('возвращает текст вложенного элемента, найденного внутри контейнера фрагмента по селектору', () => {
            const container = htmlToElement('<div><span class="title">Заголовок</span></div>');
            const fragment = new CardFragment(container);

            expect(fragment.title).toBe('Заголовок');
        });

        test('нормализует возвращаемый текст — обрезает пустые символы по краям и заменяет неразрывные пробелы на обычные', () => {
            const container = htmlToElement('<div><span class="title"> основан в&nbsp;1982 </span></div>');
            const fragment = new CardFragment(container);

            expect(fragment.title).toBe('основан в 1982');
        });

        test('если внутри контейнера фрагмента нет элемента, соответствующего селектору, генерирует ошибку', () => {
            const container = htmlToElement('<div></div>');
            const fragment = new CardFragment(container);

            expect(() => fragment.title).toThrow('element not found: .title');
        });
    });
});
