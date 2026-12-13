import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, nextTick, ref, withDirectives, resolveDirective, resolveComponent } from 'vue'
import plugin from './vue3-datepicker.js'
import duDatepicker from './duDatepicker.js'
import type { PickerHost } from './picker.js'

afterEach(() => {
    document.body.innerHTML = ''
    duDatepicker.defaults({})
})

function mount(render: () => ReturnType<typeof h>) {
    const root = document.createElement('div')

    document.body.appendChild(root)

    const app = createApp(defineComponent({ render }))

    app.use(plugin)
    app.mount(root)

    return { app, root }
}

describe('Vue 3 plugin', () => {
    it('component initializes, emits datechanged and cleans up on unmount', async () => {
        const onDatechanged = vi.fn(), dateChanged = vi.fn(), optionsReady = vi.fn()

        const { app, root } = mount(() => h(resolveComponent('duDatepicker') as never, {
            options: { clearBtn: true, events: { ready: optionsReady } },
            dateChanged,
            onDatechanged
        }))

        await nextTick()

        const el = root.querySelector('input') as PickerHost
        const picker = el._duDatepicker

        expect(el.type).toBe('text')
        expect(picker).toBeDefined()
        // callbacks given through `options.events` are kept alongside the callback props
        expect(optionsReady).toHaveBeenCalledTimes(1)

        picker?.setValue('08/05/2026')

        expect(dateChanged).toHaveBeenCalledTimes(1)
        expect(onDatechanged).toHaveBeenCalledTimes(1)

        app.unmount()

        expect(el._duDatepicker).toBeUndefined()
        expect(document.querySelector('.dcalendarpicker')).toBeNull()
    })

    it('directive initializes and destroys the date picker', async () => {
        const show = ref(true)

        const { root } = mount(() => show.value
            ? withDirectives(h('input'), [[resolveDirective('du-datepicker') as never, { theme: 'red' }]])
            : h('span'))

        await nextTick()

        const el = root.querySelector('input') as PickerHost

        expect(el._duDatepicker?.datepicker.wrapper.dataset.theme).toBe('red')

        show.value = false
        await nextTick()

        expect(el._duDatepicker).toBeUndefined()
        expect(document.querySelector('.dcalendarpicker')).toBeNull()
    })
})
