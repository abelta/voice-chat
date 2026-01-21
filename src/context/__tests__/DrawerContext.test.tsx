import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useContext } from 'react'

import DrawerContext, { DrawerProvider } from '@/context/DrawerContext'

// Single test helper component
function ContextConsumer() {
  const context = useContext(DrawerContext)
  if (!context) {
    return <div>Error: No context</div>
  }

  const { isOpen, open, close, toggle } = context

  return (
    <div>
      <div data-testid="drawer-state">{isOpen ? 'Open' : 'Closed'}</div>
      <button onClick={open} data-testid="open-button">
        Open
      </button>
      <button onClick={close} data-testid="close-button">
        Close
      </button>
      <button onClick={toggle} data-testid="toggle-button">
        Toggle
      </button>
    </div>
  )
}

describe('DrawerContext', () => {
  describe('DrawerProvider', () => {
    it('renders children', () => {
      render(
        <DrawerProvider>
          <div>Test Child</div>
        </DrawerProvider>,
      )
      expect(screen.getByText('Test Child')).toBeInTheDocument()
    })

    it('initializes with drawer open', () => {
      render(
        <DrawerProvider>
          <ContextConsumer />
        </DrawerProvider>,
      )
      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Open')
    })

    it('opens drawer when open is called', async () => {
      const user = userEvent.setup()
      render(
        <DrawerProvider>
          <ContextConsumer />
        </DrawerProvider>,
      )

      // First close the drawer
      await user.click(screen.getByTestId('close-button'))
      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Closed')

      // Then open it
      await user.click(screen.getByTestId('open-button'))
      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Open')
    })

    it('closes drawer when close is called', async () => {
      const user = userEvent.setup()
      render(
        <DrawerProvider>
          <ContextConsumer />
        </DrawerProvider>,
      )

      // Drawer starts open
      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Open')

      // Close the drawer
      await user.click(screen.getByTestId('close-button'))
      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Closed')
    })

    it('toggles drawer state when toggle is called', async () => {
      const user = userEvent.setup()
      render(
        <DrawerProvider>
          <ContextConsumer />
        </DrawerProvider>,
      )

      // Drawer starts open
      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Open')

      // Toggle to closed
      await user.click(screen.getByTestId('toggle-button'))
      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Closed')

      // Toggle back to open
      await user.click(screen.getByTestId('toggle-button'))
      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Open')
    })

    it('toggles multiple times correctly', async () => {
      const user = userEvent.setup()
      render(
        <DrawerProvider>
          <ContextConsumer />
        </DrawerProvider>,
      )

      const toggleButton = screen.getByTestId('toggle-button')

      // Toggle 3 times and verify state changes each time
      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Open')

      await user.click(toggleButton)
      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Closed')

      await user.click(toggleButton)
      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Open')

      await user.click(toggleButton)
      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Closed')
    })

    it('handles multiple open calls without changing state', async () => {
      const user = userEvent.setup()
      render(
        <DrawerProvider>
          <ContextConsumer />
        </DrawerProvider>,
      )

      const openButton = screen.getByTestId('open-button')

      // Call open multiple times
      await user.click(openButton)
      await user.click(openButton)
      await user.click(openButton)

      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Open')
    })

    it('handles multiple close calls without changing state', async () => {
      const user = userEvent.setup()
      render(
        <DrawerProvider>
          <ContextConsumer />
        </DrawerProvider>,
      )

      const closeButton = screen.getByTestId('close-button')

      // Close the drawer first
      await user.click(closeButton)
      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Closed')

      // Call close multiple times
      await user.click(closeButton)
      await user.click(closeButton)

      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Closed')
    })

    it('maintains state across multiple children', () => {
      render(
        <DrawerProvider>
          <ContextConsumer />
          <ContextConsumer />
        </DrawerProvider>,
      )

      // Both consumers should show the same state
      const states = screen.getAllByTestId('drawer-state')
      expect(states).toHaveLength(2)
      expect(states[0]).toHaveTextContent('Open')
      expect(states[1]).toHaveTextContent('Open')
    })

    it('provides all context methods', () => {
      let capturedContext:
        | (typeof DrawerContext extends React.Context<infer T> ? T : never)
        | null = null

      const ContextCapture = (): React.ReactElement | null => {
        const context = useContext(DrawerContext)
        if (context) {
          capturedContext = context
        }
        return null
      }

      render(
        <DrawerProvider>
          <ContextCapture />
        </DrawerProvider>,
      )

      expect(capturedContext).not.toBeNull()
      expect(capturedContext.isOpen).toBe(true)
      expect(typeof capturedContext.open).toBe('function')
      expect(typeof capturedContext.close).toBe('function')
      expect(typeof capturedContext.toggle).toBe('function')
    })

    it('renders error when context consumer used outside provider', () => {
      render(<ContextConsumer />)
      expect(screen.getByText('Error: No context')).toBeInTheDocument()
    })

    it('closes and opens in sequence', async () => {
      const user = userEvent.setup()
      render(
        <DrawerProvider>
          <ContextConsumer />
        </DrawerProvider>,
      )

      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Open')

      await user.click(screen.getByTestId('close-button'))
      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Closed')

      await user.click(screen.getByTestId('open-button'))
      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Open')

      await user.click(screen.getByTestId('close-button'))
      expect(screen.getByTestId('drawer-state')).toHaveTextContent('Closed')
    })
  })
})
