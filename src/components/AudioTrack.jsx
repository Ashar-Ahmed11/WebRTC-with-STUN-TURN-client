import React, { useEffect, useRef } from 'react'

const AudioTrack = ({ track }) => {
	const audioRef = useRef(null)
	useEffect(() => {
		if (!track || !audioRef.current) return
		audioRef.current.srcObject = new MediaStream([track.mediaStreamTrack])
		audioRef.current.play().catch(() => {})
	}, [track])
	return <audio ref={audioRef} autoPlay />
}

export default AudioTrack

