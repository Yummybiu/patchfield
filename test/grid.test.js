const test = require('node:test')
const assert = require('node:assert/strict')
const {layout, average} = require('../grid.js')

test('the lighthouse point stays within the selected patch', () => {
  const g = layout(512, 320, 32)
  assert.deepEqual([g.rows, g.columns, g.count], [10, 16, 160])
  assert.deepEqual(g.hit(367, 78), {index:43, row:2, column:11, x:352, y:64, width:32, height:32})
  assert.equal(g.hit(32, 31.99).index, 1)
  assert.equal(g.hit(32, 32).index, 17)
})

test('no holes, overlaps or invented edge pixels', () => {
  for (const [w,h] of [[1,1],[3,89],[146,9],[65,57],[119,191],[512,320]]) {
    for (const s of [8,16,32,48,64,96,128]) {
      const g = layout(w,h,s)
      const coverage = new Uint8Array(w*h)
      for (let k=0;k<g.count;k++) {
        const cell = g.at(k)
        const {x,y,width,height} = cell
        assert.ok(width>0 && width<=s && height>0 && height<=s)
        assert.deepEqual(g.hit(x+width-.1,y+height-.1),cell)
        assert.ok(x+width<=w && y+height<=h)
        for(let j=y;j<y+height;j++) for(let i=x;i<x+width;i++) coverage[w*j+i]++
      }
      assert.ok(coverage.every(n=>n===1))
    }
  }
})

test('rejects empty grids and invalid lookups', () => {
  for (const n of [0,-1,NaN,2.5]) assert.throws(()=>layout(10,20,n),RangeError)
  const g=layout(50,30,16)
  for (const n of [-1,8,0.5,Infinity]) assert.throws(()=>g.at(n),RangeError)
  assert.equal(g.hit(50,0),null)
  assert.equal(g.hit(0,30),null)
})

test('means use the original image stride and valid pixels only', () => {
  const image = {width:2, data: new Uint8ClampedArray([5,0,1,255, 130,5,4,255, 5,10,1,255, 0,0,0,0])}
  assert.deepEqual(average(image,{x:0,y:0,width:1,height:2}),[5,5,1,255])
  assert.deepEqual(average(image,{x:1,y:0,width:1,height:2}),[130,5,4,128])
  assert.deepEqual(average(image,{x:1,y:1,width:1,height:1}),[0,0,0,0])
})
