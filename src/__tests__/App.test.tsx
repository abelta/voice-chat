import { render, screen } from '@testing-library/react'

import App from '@/App'

jest.mock('@/components/Drawer', () => () => <div data-testid="drawer" />)
jest.mock('@/components/AudioBar', () => () => <div data-testid="audio-bar" />)
jest.mock('@/components/TranscriptsList', () => () => <div data-testid="transcripts-list" />)

describe('App', () => {
  it('renders layout, header, and child components', () => {
    render(<App />)

    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByText('Voice Chat')).toBeInTheDocument()
    expect(screen.getByTestId('drawer')).toBeInTheDocument()
    expect(screen.getByTestId('audio-bar')).toBeInTheDocument()
    expect(screen.getByTestId('transcripts-list')).toBeInTheDocument()
  })
})
